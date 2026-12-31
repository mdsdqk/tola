/** Longer than a screen takes to open, and shorter than anyone means to tap twice. */
export const OPENING_MS = 600;

/**
 * Ignores a call that comes while the last one is still taking effect. A second tap
 * would otherwise open the same screen twice, or close the screen underneath too.
 */
export function once<Args extends unknown[]>(
  run: (...args: Args) => void,
  now: () => number = () => performance.now(),
): (...args: Args) => void {
  let last = Number.NEGATIVE_INFINITY;
  return (...args) => {
    const at = now();
    if (at - last < OPENING_MS) return;
    last = at;
    run(...args);
  };
}
