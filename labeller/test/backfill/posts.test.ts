import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { fetchPosts, POSTS_PER_REQUEST } from '../../src/backfill/posts.js';

const reply = (status: number, body: unknown = {}) =>
	new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('fetchPosts', () => {
	it('asks for each uri and keeps only well-formed posts', async () => {
		let asked = '';
		const posts = await fetchPosts(['at://a/b/1', 'at://a/b/2'], async (url) => {
			asked = url.toString();
			return reply(200, {
				posts: [{ uri: 'at://a/b/1', cid: 'c1', record: { text: 'x' } }, { uri: 'at://a/b/2' }]
			});
		});
		assert.match(asked, /getPosts/);
		assert.equal(asked.match(/uris=/g)?.length, 2);
		assert.deepEqual(posts, [{ uri: 'at://a/b/1', cid: 'c1', record: { text: 'x' } }]);
	});

	it('reports a 429 as a request to wait', async () => {
		assert.equal(await fetchPosts(['at://a/b/1'], async () => reply(429)), undefined);
	});

	it('throws on other failures', async () => {
		await assert.rejects(
			fetchPosts(['at://a/b/1'], async () => reply(504)),
			/504/
		);
	});

	it('keeps batches within the AppView limit', () => {
		assert.equal(POSTS_PER_REQUEST, 25);
	});
});
