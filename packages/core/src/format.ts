import type { Fineness } from "./types";
import { indiaTime, isRealDate } from "./time";
import { divRoundHalfUp } from "./valuation";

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

/** Up to 3 decimals and no trailing zeros: "10.5 g". */
export function formatWeight(mg: number): string {
  return `${mg < 0 ? MINUS : ""}${formatGramsInput(mg)} g`;
}

const LAKH_PAISE = 1_00_000_00;
const CRORE_PAISE = 100 * LAKH_PAISE;

function formatShortSize(paise: number): string {
  const abs = Math.abs(paise);
  if (abs < LAKH_PAISE) return formatRupees(abs);
  const inHundredths = (unit: number) => Number(divRoundHalfUp(BigInt(abs) * 100n, BigInt(unit)));
  const lakhs = inHundredths(LAKH_PAISE);
  const [hundredths, suffix] = lakhs < 100_00 ? [lakhs, "L"] : [inHundredths(CRORE_PAISE), "Cr"];
  const whole = groupIndian(String(Math.trunc(hundredths / 100)));
  return `₹${whole}.${String(hundredths % 100).padStart(2, "0")}${suffix}`;
}

/** For small spaces: "₹2.08L" or "₹1.38Cr" from a lakh up. Never for a total. */
export function formatShortRupees(paise: number): string {
  return `${paise < 0 ? MINUS : ""}${formatShortSize(paise)}`;
}

export function formatShortGain(paise: number): string {
  const size = formatShortSize(paise);
  if (size === "₹0") return size;
  return `${paise < 0 ? MINUS : "+"}${size}`;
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

/** For shares of a whole, where decimals don't help: "46%", "Under 1%". */
export function formatPercentWhole(bps: number): string {
  if (bps > 0 && bps < 100) return "Under 1%";
  return `${Math.trunc((bps + 50) / 100)}%`;
}

/** One decimal below 100%, whole from there: "15.2%", "207%". */
export function formatYearly(bps: number): string {
  const abs = Math.abs(bps);
  const tenths = Math.trunc((abs + 5) / 10);
  if (tenths === 0) return "0%";
  const size =
    tenths < 1000
      ? `${Math.trunc(tenths / 10)}.${tenths % 10}`
      : groupIndian(String(Math.trunc((abs + 50) / 100)));
  return `${bps < 0 ? MINUS : ""}${size}%`;
}

/** The same, always signed: "+15.2%". */
export function formatReturn(bps: number): string {
  const text = formatYearly(bps);
  return bps > 0 && text !== "0%" ? `+${text}` : text;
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
