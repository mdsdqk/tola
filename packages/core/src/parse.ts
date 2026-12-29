/** Parse a typed decimal into an integer scaled by `decimals` places. */
export function parseDecimal(input: string, decimals: number): number | null {
  const stripped = input.replace(/[,\s]/g, "");
  if (!/^\d+(\.\d+)?$/.test(stripped)) return null;

  const dot = stripped.indexOf(".");
  const whole = dot === -1 ? stripped : stripped.slice(0, dot);
  const frac = dot === -1 ? "" : stripped.slice(dot + 1);
  if (frac.length > decimals) return null;

  const digits = whole + frac.padEnd(decimals, "0");
  const value = BigInt(digits);
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  return Number(value);
}
