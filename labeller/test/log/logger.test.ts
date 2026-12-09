import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { formatLine } from '../../src/log/logger.js';

const when = new Date('2026-12-09T03:00:00.000Z');

describe('formatLine', () => {
	it('puts the time, a padded level, the component and the message first', () => {
		assert.equal(
			formatLine(when, 'warn', 'monitor', 'pause'),
			'2026-12-09T03:00:00.000Z WARN  monitor pause'
		);
	});

	it('adds fields as key=value, leaving plain values bare', () => {
		assert.equal(
			formatLine(when, 'info', 'backfill', 'scanned', { posts: 1200, cursor: 'abc/def' }),
			'2026-12-09T03:00:00.000Z INFO  backfill scanned posts=1200 cursor=abc/def'
		);
	});

	it('quotes values that contain spaces, so each value stays one token', () => {
		assert.equal(
			formatLine(when, 'warn', 'monitor', 'pause', { reason: 'processor 80% busy' }),
			'2026-12-09T03:00:00.000Z WARN  monitor pause reason="processor 80% busy"'
		);
	});

	it('prints an error as its message, and skips undefined fields', () => {
		assert.equal(
			formatLine(when, 'error', 'replay', 'failed', {
				error: new Error('no such table'),
				retry: undefined
			}),
			'2026-12-09T03:00:00.000Z ERROR replay failed error="no such table"'
		);
	});

	it('writes objects as JSON', () => {
		assert.equal(
			formatLine(when, 'info', 'judge', 'ready', { backend: { provider: 'opencode' } }),
			'2026-12-09T03:00:00.000Z INFO  judge ready backend={"provider":"opencode"}'
		);
	});
});
