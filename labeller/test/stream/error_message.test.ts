import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { describeStreamError } from '../../src/stream/error_message.js';

describe('describeStreamError', () => {
	it('names an error that has no message', () => {
		assert.equal(describeStreamError(undefined), 'connection error');
		assert.equal(describeStreamError(new Error('')), 'Error no message');
	});

	it('keeps the message and any code', () => {
		const error = Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' });
		assert.equal(describeStreamError(error), 'Error (ECONNRESET) socket hang up');
	});

	it('describes things that are not errors', () => {
		assert.equal(describeStreamError('closed'), 'closed');
	});
});
