import { indiaDate } from "@tola/core";

/** How often the job runs, from the hour. A test compares it with `crons` in wrangler.jsonc. */
export const JOB_MINUTES = 15;

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const INDIA_MS = 330 * MINUTE_MS;
/** Time for the job to finish and for Workers KV to show the new value everywhere. */
const SETTLE_MS = 2 * MINUTE_MS;

/** The first moment after `now` when a run that starts every `period` has settled. */
function nextSettled(now: Date, period: number, offset = 0): string {
  const passed = Math.floor((now.getTime() - SETTLE_MS + offset) / period);
  return new Date((passed + 1) * period - offset + SETTLE_MS).toISOString();
}

/** When it's worth asking for the latest rate again. */
export function validTillRun(now: Date): string {
  return nextSettled(now, JOB_MINUTES * MINUTE_MS);
}

/** When it's worth asking for the history again. */
export function validTillDay(now: Date): string {
  return nextSettled(now, DAY_MS, INDIA_MS);
}

/**
 * Today in India, except that a day lasts until its last price has settled. The run at
 * midnight can still bring a price from a few seconds before.
 */
export function settledDay(now: Date): string {
  return indiaDate(new Date(now.getTime() - SETTLE_MS).toISOString());
}
