// Labels a post the backfill queued. Only the explicit label is applied: backfilled posts never
// get the influenced label, and nothing is withdrawn, since the archive is not watched for edits.
import { detect } from '../detect/match.js';
import { postText } from '../detect/record.js';
import { LABEL } from './definition.js';
import type { LabelStore } from './reconcile.js';

export type BacklogResult = 'labelled' | 'already' | 'not-matched';

export async function labelBacklogPost(
	uri: string,
	cid: string,
	record: unknown,
	store: LabelStore
): Promise<BacklogResult> {
	if (!detect(postText(record)).matched) return 'not-matched';
	const current = await store.active(uri, LABEL);
	if (current && current.cid === cid) return 'already';
	await store.apply(uri, cid, LABEL);
	return 'labelled';
}
