import { formatPercentInput, parseDecimal, type Deductions } from "@tola/core";

export const DEDUCTION_KINDS = ["jewellery", "coin", "bar", "digital", "sgb"] as const;

export type DeductionKind = (typeof DEDUCTION_KINDS)[number];

export type DeductionTexts = Record<DeductionKind, string>;

export function deductionTextsFrom(deductions: Deductions): DeductionTexts {
  return {
    jewellery: formatPercentInput(deductions.jewellery),
    coin: formatPercentInput(deductions.coin),
    bar: formatPercentInput(deductions.bar),
    digital: formatPercentInput(deductions.digital),
    sgb: formatPercentInput(deductions.sgb),
  };
}

export function deductionsChanged(texts: DeductionTexts, deductions: Deductions): boolean {
  return DEDUCTION_KINDS.some((kind) => {
    const parsed = parseDecimal(texts[kind].trim(), 2);
    return parsed === null || parsed !== deductions[kind];
  });
}

/** parseDecimal with 2 places yields basis points. A blank or bad string stays as typed so validation can name it. */
export function deductionInput(texts: DeductionTexts): Record<DeductionKind, unknown> {
  const input = {} as Record<DeductionKind, unknown>;
  for (const kind of DEDUCTION_KINDS) {
    const text = texts[kind].trim();
    if (text === "") {
      input[kind] = "";
      continue;
    }
    const parsed = parseDecimal(text, 2);
    input[kind] = parsed === null ? text : parsed;
  }
  return input;
}
