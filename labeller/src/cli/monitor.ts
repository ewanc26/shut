// Advises the labeller and backfill when to pause: pnpm monitor [--once] [--file <path>]
// Run it on the host, not in a container. It measures every 30 seconds while the load is
// changing or paused, and every 2 minutes once it has been calm, so an idle Mac is not
// woken needlessly. With --once it takes one measurement and exits, for a scheduler to repeat.
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { writeAdvice, writeJson } from '../schedule/advice.js';
import { measure } from '../schedule/metrics.js';
import { logger } from '../log/logger.js';
import { decide, DEFAULT_LIMITS, type State } from '../schedule/policy.js';

const log = logger('monitor');

/** Measured often while the load is changing or the work is paused. */
const ACTIVE_MS = 30_000;
/** Measured rarely once the load has been calm, to avoid needless wake-ups. */
const CALM_MS = 120_000;

const { values } = parseArgs({
	args: process.argv.slice(2).filter((argument) => argument !== '--'),
	options: { once: { type: 'boolean' }, file: { type: 'string' } }
});
const file = values.file || process.env.SCHEDULE_FILE;
if (!file) throw new Error('Name the advice file with --file or SCHEDULE_FILE.');

const percent = (name: string, fallback: number): number => {
	const setting = process.env[name]?.trim();
	if (!setting) return fallback;
	const value = Number(setting);
	if (!(value > 0 && value <= 100)) throw new Error(`${name} must be from 1 to 100.`);
	return value / 100;
};
const limits = {
	...DEFAULT_LIMITS,
	busyCpu: percent('MONITOR_BUSY_CPU', DEFAULT_LIMITS.busyCpu),
	calmCpu: percent('MONITOR_CALM_CPU', DEFAULT_LIMITS.calmCpu)
};
if (limits.calmCpu >= limits.busyCpu)
	throw new Error('MONITOR_CALM_CPU must be below MONITOR_BUSY_CPU.');

mkdirSync(dirname(file), { recursive: true });
/** Kept beside the advice so that single runs remember what came before. */
const statePath = `${file}.state`;

function previous(): State | undefined {
	try {
		return JSON.parse(readFileSync(statePath, 'utf8')) as State;
	} catch {
		return;
	}
}

let state = previous();
for (;;) {
	const sample = await measure().catch((error: Error) => {
		log.warn('could not measure', { error });
		return undefined;
	});
	const was = state?.pause ?? false;
	state = decide(state, sample, Date.now(), limits);
	writeAdvice(file, { pause: state.pause, reason: state.reason, at: state.seenAt });
	writeJson(statePath, state);
	log.debug('measured', {
		cpu: sample && sample.cpu.toFixed(2),
		pause: state.pause,
		reason: state.reason
	});
	if (state.pause !== was)
		log.info(state.pause ? 'pausing the labeller and backfill' : 'resuming', {
			reason: state.reason
		});
	if (values.once) break;
	const calm = !state.pause && state.reason === 'calm';
	await wait(calm ? CALM_MS : ACTIVE_MS);
}
