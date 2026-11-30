// Labels the posts the backfill queued with incel-language. A dry run unless --publish is given.
// Stop the labeller first: both processes write to labels.db.
// pnpm publish-backfill [--publish] [--limit <n>]
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { LabelerServer } from '@skyware/labeler';
import { backfillQueue, type Step } from '../backfill/queue.js';
import { fetchPosts, POSTS_PER_REQUEST } from '../backfill/posts.js';
import { detect } from '../detect/match.js';
import { postText } from '../detect/record.js';
import { labelBacklogPost } from '../label/backlog.js';
import { serverStore } from '../label/store.js';
import { readConfig } from '../server/config.js';

const RETRY_MS = 60_000;

const { values } = parseArgs({
	args: process.argv.slice(2).filter((argument) => argument !== '--'),
	options: { publish: { type: 'boolean' }, limit: { type: 'string' } }
});
const publish = values.publish === true;
const limit = values.limit === undefined ? undefined : Number(values.limit);
if (limit !== undefined && !(limit > 0)) throw new Error('--limit must be above zero.');

const dataDir = process.env.DATA_DIR || fileURLToPath(new URL('../../../data', import.meta.url));
const path = process.env.BACKFILL_DB || join(dataDir, 'backfill.db');
const config = publish ? readConfig() : undefined;

const queue = backfillQueue(path);
const rows = (queue.all() as { uri: string }[]).slice(0, limit);
console.log(
	`${rows.length} queued posts. ${publish ? 'Publishing.' : 'Dry run: nothing is written.'}`
);

const server = config
	? new LabelerServer({
			did: config.did,
			signingKey: config.signingKey,
			dbPath: join(config.dataDir, 'labels.db')
		})
	: undefined;
const store = server ? await serverStore(server) : undefined;

const counts = { labelled: 0, already: 0, notMatched: 0, gone: 0 };
try {
	for (let start = 0; start < rows.length; start += POSTS_PER_REQUEST) {
		const chunk = rows.slice(start, start + POSTS_PER_REQUEST);
		let current;
		while (!(current = await fetchPosts(chunk.map((row) => row.uri)))) {
			console.log(`Waiting ${RETRY_MS / 1000}s: the AppView asked us to slow down`);
			await wait(RETRY_MS);
		}
		const byUri = new Map(current.map((post) => [post.uri, post]));
		const handled: Step[] = [];
		for (const row of chunk) {
			const post = byUri.get(row.uri);
			// Deleted since the archive was read: nothing to label, so it leaves the queue.
			if (!post) {
				counts.gone++;
				handled.push({ remove: row.uri });
				continue;
			}
			if (!store) {
				if (detect(postText(post.record)).matched) counts.labelled++;
				else counts.notMatched++;
				continue;
			}
			const result = await labelBacklogPost(post.uri, post.cid, post.record, store);
			if (result === 'labelled') counts.labelled++;
			else if (result === 'already') counts.already++;
			else counts.notMatched++;
			handled.push({ remove: row.uri });
		}
		// Removed as they are handled, so an interrupted run carries on where it stopped.
		if (publish && handled.length) queue.write(handled, queue.cursor());
		console.log(`Handled ${start + chunk.length} of ${rows.length}`);
	}
} finally {
	queue.close();
	server?.db.close();
}

const verb = publish ? 'Labelled' : 'Would label';
console.log(
	`${verb} ${counts.labelled}, already labelled ${counts.already}, ` +
		`not matching ${counts.notMatched}, deleted ${counts.gone}.`
);
