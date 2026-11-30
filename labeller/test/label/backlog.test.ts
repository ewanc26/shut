import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { LABEL } from '../../src/label/definition.js';
import { labelBacklogPost } from '../../src/label/backlog.js';
import type { LabelStore } from '../../src/label/reconcile.js';

const uri = 'at://did:plc:author/app.bsky.feed.post/abc';

function fakeStore(active?: { cid?: string }) {
	const applied: { uri: string; cid: string | undefined; label: string }[] = [];
	const store: LabelStore = {
		active: async () => active,
		apply: async (u, cid, label) => {
			applied.push({ uri: u, cid, label });
		},
		negate: async () => {
			throw new Error('backlog labelling never withdraws');
		}
	};
	return { store, applied };
}

describe('labelBacklogPost', () => {
	it('applies only the explicit label to a matching post', async () => {
		const { store, applied } = fakeStore();
		const result = await labelBacklogPost(uri, 'cid1', { text: 'foid' }, store);
		assert.equal(result, 'labelled');
		assert.deepEqual(applied, [{ uri, cid: 'cid1', label: LABEL }]);
	});

	it('never applies the influenced label, even to a strict-only match', async () => {
		const { store, applied } = fakeStore();
		const result = await labelBacklogPost(uri, 'cid1', { text: 'pure cope' }, store);
		assert.equal(result, 'not-matched');
		assert.deepEqual(applied, []);
	});

	it('leaves an ordinary post alone', async () => {
		const { store, applied } = fakeStore();
		assert.equal(await labelBacklogPost(uri, 'cid1', { text: 'hello' }, store), 'not-matched');
		assert.deepEqual(applied, []);
	});

	it('does nothing when the same version is already labelled', async () => {
		const { store, applied } = fakeStore({ cid: 'cid1' });
		assert.equal(await labelBacklogPost(uri, 'cid1', { text: 'foid' }, store), 'already');
		assert.deepEqual(applied, []);
	});

	it('labels a new version of a post that was labelled before', async () => {
		const { store, applied } = fakeStore({ cid: 'old' });
		assert.equal(await labelBacklogPost(uri, 'cid2', { text: 'foid' }, store), 'labelled');
		assert.equal(applied.length, 1);
	});
});
