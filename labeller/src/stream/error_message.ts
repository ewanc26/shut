/**
 * Says what a Jetstream error was. Some WebSocket errors carry no message, so the log
 * would otherwise read only "Jetstream error:" with nothing after it.
 */
export function describeStreamError(error: unknown): string {
	if (!(error instanceof Error)) return error === undefined ? 'connection error' : String(error);
	const code = (error as NodeJS.ErrnoException).code;
	const detail = error.message || 'no message';
	return [error.name, code && `(${code})`, detail].filter(Boolean).join(' ');
}
