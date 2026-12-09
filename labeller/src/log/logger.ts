// One format for every service log line, so they can be read and grepped the same way:
//
//   2026-12-09T03:00:00.000Z WARN  monitor pause reason="processor 80% busy" cpu=0.8
//
// Fields follow the message as key=value pairs. Values with spaces or other unusual characters
// are quoted. LOG_LEVEL (debug, info, warn or error; default info) sets what is printed.
// Warnings and errors go to stderr, everything else to stdout.

export type Level = 'debug' | 'info' | 'warn' | 'error';
export type Fields = Record<string, unknown>;

export interface Logger {
	debug(message: string, fields?: Fields): void;
	info(message: string, fields?: Fields): void;
	warn(message: string, fields?: Fields): void;
	error(message: string, fields?: Fields): void;
}

const RANK: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

/** Plain words and paths are left bare; anything else is JSON-quoted so one value stays one token. */
const PLAIN = /^[\w.:/@+-]+$/;

function render(value: unknown): string {
	if (value instanceof Error) return render(value.message);
	if (typeof value === 'string') return PLAIN.test(value) ? value : JSON.stringify(value);
	if (typeof value === 'object' && value !== null) return JSON.stringify(value);
	return String(value);
}

/** One log line, without printing it. Fields left undefined are omitted. */
export function formatLine(
	when: Date,
	level: Level,
	component: string,
	message: string,
	fields: Fields = {}
): string {
	const pairs = Object.entries(fields)
		.filter(([, value]) => value !== undefined)
		.map(([key, value]) => ` ${key}=${render(value)}`)
		.join('');
	return `${when.toISOString()} ${level.toUpperCase().padEnd(5)} ${component} ${message}${pairs}`;
}

function threshold(): number {
	const name = process.env.LOG_LEVEL?.trim().toLowerCase();
	return name && name in RANK ? RANK[name as Level] : RANK.info;
}

const PRINT: Record<Level, (line: string) => void> = {
	debug: (line) => console.log(line),
	info: (line) => console.log(line),
	warn: (line) => console.warn(line),
	error: (line) => console.error(line)
};

/** For a callback that takes a finished line of text, such as an injected `log` option. */
export function lines(component: string): (line: string) => void {
	const log = logger(component);
	return (line) => log.info(line);
}

/** A logger that prints every line with the given component name, such as `server` or `judge`. */
export function logger(component: string): Logger {
	const emit = (level: Level, message: string, fields?: Fields): void => {
		if (RANK[level] < threshold()) return;
		PRINT[level](formatLine(new Date(), level, component, message, fields));
	};
	return {
		debug: (message, fields) => emit('debug', message, fields),
		info: (message, fields) => emit('info', message, fields),
		warn: (message, fields) => emit('warn', message, fields),
		error: (message, fields) => emit('error', message, fields)
	};
}
