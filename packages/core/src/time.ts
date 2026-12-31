const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const STALE_MS = 72 * 60 * 60 * 1000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface CivilTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function padYear(year: number): string {
  return String(year).padStart(4, "0");
}

function utcFromDate(text: string): number | null {
  const match = DATE_RE.exec(text);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = Date.UTC(year, month - 1, day);
  const check = new Date(utc);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return utc;
}

export function isRealDate(text: string): boolean {
  return utcFromDate(text) !== null;
}

/** A day, or only its month or year: "2012-02-14", "2012-02" or "2012". */
export function isPartialDate(text: string): boolean {
  if (/^\d{4}$/.test(text)) return true;
  return isRealDate(/^\d{4}-\d{2}$/.test(text) ? `${text}-01` : text);
}

/** Compares only the parts given, so this month isn't in the future. */
export function isAfterDay(partial: string, day: string): boolean {
  return partial > day.slice(0, partial.length);
}

/** The day itself, or the middle of its month or year. Never later than today. */
export function middleOf(partial: string, today: string): string {
  const day = partial.length === 4 ? `${partial}-07-01` : partial.length === 7 ? `${partial}-15` : partial;
  return day < today ? day : today;
}

export function addDays(date: string, days: number): string {
  const utc = utcFromDate(date);
  return utc === null ? date : new Date(utc + days * DAY_MS).toISOString().slice(0, 10);
}

/** 29 February becomes the 28th in a year without one. */
export function addYears(date: string, years: number): string {
  const moved = `${padYear(Number(date.slice(0, 4)) + years)}${date.slice(4)}`;
  return isRealDate(moved) ? moved : `${moved.slice(0, 8)}28`;
}

export function daysBetween(from: string, to: string): number {
  const a = utcFromDate(from);
  const b = utcFromDate(to);
  if (a === null || b === null) return Number.NaN;
  return (b - a) / DAY_MS;
}

function instantMs(iso: string): number | null {
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms;
}

export function indiaTime(iso: string): CivilTime | null {
  const ms = instantMs(iso);
  if (ms === null) return null;
  const india = new Date(ms + IST_OFFSET_MS);
  return {
    year: india.getUTCFullYear(),
    month: india.getUTCMonth() + 1,
    day: india.getUTCDate(),
    hour: india.getUTCHours(),
    minute: india.getUTCMinutes(),
  };
}

export function indiaDate(iso: string): string {
  const parts = indiaTime(iso);
  if (!parts) return "";
  return `${padYear(parts.year)}-${pad2(parts.month)}-${pad2(parts.day)}`;
}

export function isRateStale(asOf: string, now: string): boolean {
  const a = instantMs(asOf);
  const n = instantMs(now);
  if (a === null || n === null) return false;
  return n - a > STALE_MS;
}

export function rateAge(asOf: string, now: string): string {
  const days = daysBetween(indiaDate(asOf), indiaDate(now));
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days old`;
}
