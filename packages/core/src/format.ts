import type { Fineness } from "./types";
import { indiaTime, isRealDate } from "./time";

function parseYmd(text: string): { year: number; month: number; day: number } | null {
  if (!isRealDate(text)) return null;
  return {
    year: Number(text.slice(0, 4)),
    month: Number(text.slice(5, 7)),
    day: Number(text.slice(8, 10)),
  };
}

const MINUS = "\u2212";
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const KARAT: Record<Fineness, string> = {
  999: "24K",
  995: "24K",
  916: "22K",
  875: "21K",
  750: "18K",
  585: "14K",
  375: "9K",
};

function groupIndian(digits: string): string {
  if (digits.length <= 3) return digits;
  const last3 = digits.slice(-3);
  let rest = digits.slice(0, -3);
  const groups: string[] = [];
  while (rest.length > 2) {
    groups.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest.length > 0) groups.unshift(rest);
  return `${groups.join(",")},${last3}`;
}

function roundHalfAwayFromZero(paise: number): number {
  const sign = paise < 0 ? -1 : 1;
  const abs = Math.abs(paise);
  const rupees = Math.trunc(abs / 100);
  const rem = abs % 100;
  return sign * (rem >= 50 ? rupees + 1 : rupees);
}

function formatWholeRupees(rupees: number): string {
  const grouped = groupIndian(String(Math.abs(rupees)));
  if (rupees < 0) return `${MINUS}₹${grouped}`;
  return `₹${grouped}`;
}

export function formatRupees(paise: number): string {
  const rupees = roundHalfAwayFromZero(paise);
  if (rupees === 0) return "₹0";
  return formatWholeRupees(rupees);
}

function exactRupeeParts(paise: number): { sign: string; whole: string; frac: string | null } {
  const sign = paise < 0 ? MINUS : "";
  const abs = Math.abs(paise);
  const whole = Math.trunc(abs / 100);
  const frac = abs % 100;
  return {
    sign,
    whole: groupIndian(String(whole)),
    frac: frac === 0 ? null : String(frac).padStart(2, "0"),
  };
}

export function formatExactRupees(paise: number): string {
  const { sign, whole, frac } = exactRupeeParts(paise);
  if (frac === null) return `${sign}₹${whole}`;
  return `${sign}₹${whole}.${frac}`;
}

export function formatGain(paise: number): string {
  const rupees = roundHalfAwayFromZero(paise);
  if (rupees === 0) return "₹0";
  if (rupees > 0) return `+${formatWholeRupees(rupees)}`;
  return formatWholeRupees(rupees);
}

export function formatWeight(mg: number): string {
  const sign = mg < 0 ? MINUS : "";
  const abs = Math.abs(mg);
  const whole = Math.trunc(abs / 1000);
  const frac = String(abs % 1000).padStart(3, "0");
  return `${sign}${groupIndian(String(whole))}.${frac} g`;
}

export function formatRupeesInput(paise: number): string {
  const { whole, frac } = exactRupeeParts(paise);
  if (frac === null) return whole;
  return `${whole}.${frac}`;
}

export function formatGramsInput(mg: number): string {
  const abs = Math.abs(mg);
  const whole = Math.trunc(abs / 1000);
  const frac = abs % 1000;
  const grouped = groupIndian(String(whole));
  if (frac === 0) return grouped;
  const fracStr = String(frac).padStart(3, "0").replace(/0+$/, "");
  return `${grouped}.${fracStr}`;
}

function trimPercent(bps: number): string {
  const abs = Math.abs(bps);
  const whole = Math.trunc(abs / 100);
  const frac = abs % 100;
  if (frac === 0) return String(whole);
  const fracStr = String(frac).padStart(2, "0").replace(/0+$/, "");
  return `${whole}.${fracStr}`;
}

export function formatPercent(bps: number): string {
  const sign = bps < 0 ? MINUS : "";
  return `${sign}${trimPercent(bps)}%`;
}

export function formatPercentInput(bps: number): string {
  return trimPercent(bps);
}

export function karatLabel(fineness: Fineness): string {
  return KARAT[fineness];
}

export function formatPurity(fineness: Fineness): string {
  return `${karatLabel(fineness)} (${fineness})`;
}

/** Shows only the parts given: "14 Feb 2012", "Feb 2012" or "2012". */
export function formatDate(isoDate: string): string {
  const monthOnly = /^(\d{4})-(\d{2})$/.exec(isoDate);
  if (monthOnly) return `${MONTHS[Number(monthOnly[2]) - 1] ?? ""} ${monthOnly[1]}`.trim();
  const parts = parseYmd(isoDate);
  if (!parts) return isoDate;
  const month = MONTHS[parts.month - 1] ?? "";
  return `${parts.day} ${month} ${parts.year}`;
}

export function formatShortDate(isoDate: string): string {
  const parts = parseYmd(isoDate);
  if (!parts) return isoDate;
  const month = MONTHS[parts.month - 1] ?? "";
  return `${parts.day} ${month}`;
}

export function formatInstant(iso: string): string {
  const parts = indiaTime(iso);
  if (!parts) return iso;
  const month = MONTHS[parts.month - 1] ?? "";
  const hour12 = parts.hour % 12 === 0 ? 12 : parts.hour % 12;
  const minute = String(parts.minute).padStart(2, "0");
  const suffix = parts.hour < 12 ? "am" : "pm";
  return `${parts.day} ${month} ${parts.year}, ${hour12}:${minute} ${suffix}`;
}
