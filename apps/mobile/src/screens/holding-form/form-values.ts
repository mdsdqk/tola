import {
  formatGramsInput,
  formatRupees,
  formatRupeesInput,
  formatWeight,
  JEWELLERY_TYPE_LABEL,
  parseDecimal,
  valueHolding,
  type Acquisition,
  type Deductions,
  type Errors,
  type Fineness,
  type Holding,
  type HoldingInput,
  type JewelleryType,
  type Kind,
  type Rate,
  type Valuation,
} from "@tola/core";

export interface FormValues {
  kind: Kind;
  memberId: string | null;
  name: string;
  jewelleryType: JewelleryType | null;
  fineness: Fineness | null;
  netWeight: string;
  grossWeight: string;
  currentValue: string;
  huid: string;
  acquisition: Acquisition;
  acquiredOn: string | null;
  price: string;
  makingCharges: string;
  gst: string;
  seller: string;
  notes: string;
}

export function emptyValues(selfId: string | null): FormValues {
  return {
    kind: "jewellery",
    memberId: selfId,
    name: "",
    jewelleryType: null,
    fineness: 916,
    netWeight: "",
    grossWeight: "",
    currentValue: "",
    huid: "",
    acquisition: "purchase",
    acquiredOn: null,
    price: "",
    makingCharges: "",
    gst: "",
    seller: "",
    notes: "",
  };
}

/** Empty is null. Text that isn't a number is NaN, so the core answers "is invalid". */
export function typedNumber(text: string, decimals: number): number | null {
  if (text.trim() === "") return null;
  return parseDecimal(text, decimals) ?? Number.NaN;
}

export const GRAMS = 3;
const RUPEES = 2;

export function toInput(values: FormValues): HoldingInput {
  const { kind } = values;
  const input: HoldingInput = {
    memberId: values.memberId,
    kind,
    name: values.name,
    acquisition: values.acquisition,
    acquiredOn: values.acquiredOn,
    purchasePricePaise: typedNumber(values.price, RUPEES),
    seller: values.seller.trim() || null,
    notes: values.notes.trim() || null,
  };

  if (kind === "manual") {
    input.currentValuePaise = typedNumber(values.currentValue, RUPEES);
  } else {
    input.fineness = kind === "sgb" ? 999 : values.fineness;
    input.netWeightMg = typedNumber(values.netWeight, GRAMS);
  }

  if (kind === "jewellery") {
    input.jewelleryType = values.jewelleryType;
    input.grossWeightMg = typedNumber(values.grossWeight, GRAMS);
    input.huid = values.huid.trim() || null;
    input.makingChargesPaise = typedNumber(values.makingCharges, RUPEES);
    input.gstPaise = typedNumber(values.gst, RUPEES);
  }
  return input;
}

const grams = (mg: number | null) => (mg === null ? "" : formatGramsInput(mg));
const rupees = (paise: number | null) => (paise === null ? "" : formatRupeesInput(paise));

export function fromHolding(holding: Holding): FormValues {
  return {
    kind: holding.kind,
    memberId: holding.memberId,
    name: holding.name,
    jewelleryType: holding.jewelleryType,
    fineness: holding.fineness,
    netWeight: grams(holding.netWeightMg),
    grossWeight: grams(holding.grossWeightMg),
    currentValue: rupees(holding.currentValuePaise),
    huid: holding.huid ?? "",
    acquisition: holding.acquisition,
    acquiredOn: holding.acquiredOn,
    price: rupees(holding.purchasePricePaise),
    makingCharges: rupees(holding.makingChargesPaise),
    gst: rupees(holding.gstPaise),
    seller: holding.seller ?? "",
    notes: holding.notes ?? "",
  };
}

/** A number that is safe to value, or null while the text is half typed. */
export function usable(text: string, decimals: number): number | null {
  const value = typedNumber(text, decimals);
  return value !== null && Number.isSafeInteger(value) ? value : null;
}

/** The core's limit. Beyond it the text is a slip, not a weight to value. */
const MAX_WEIGHT_MG = 100_000_000;

export function preview(values: FormValues, rate: Rate | null, deductions: Deductions): Valuation | null {
  const { kind } = values;
  const fineness = kind === "sgb" ? 999 : values.fineness;
  const netWeightMg = usable(values.netWeight, GRAMS);
  const currentValuePaise = usable(values.currentValue, RUPEES);

  if (kind === "manual") {
    if (currentValuePaise === null) return null;
  } else if (fineness === null || netWeightMg === null || netWeightMg <= 0 || netWeightMg > MAX_WEIGHT_MG) {
    return null;
  }

  return valueHolding(
    {
      kind,
      fineness,
      netWeightMg,
      currentValuePaise,
      purchasePricePaise: usable(values.price, RUPEES),
      makingChargesPaise: usable(values.makingCharges, RUPEES),
      gstPaise: usable(values.gst, RUPEES),
      status: "held",
      salePricePaise: null,
    },
    rate,
    deductions,
  );
}

export interface Worth {
  label: string | null;
  note: string | null;
  figure: string;
}

/** What the save bar says about a preview. */
export function worth(kind: Kind, valuation: Valuation | null, netWeightMg: number | null): Worth {
  const nothing: Worth = { label: null, note: null, figure: "\u2014" };
  if (!valuation) return nothing;
  const { marketValuePaise, buybackValuePaise } = valuation;
  if (marketValuePaise === null) {
    return netWeightMg === null ? nothing : { label: "Weight", note: null, figure: formatWeight(netWeightMg) };
  }
  const note =
    kind === "manual" || buybackValuePaise === null ? null : `Buyback ${formatRupees(buybackValuePaise)}`;
  return { label: "Market value", note, figure: formatRupees(marketValuePaise) };
}

function isTypeLabel(name: string, type: JewelleryType | null): boolean {
  return type !== null && name === JEWELLERY_TYPE_LABEL[type];
}

export function changeKind(values: FormValues, kind: Kind): FormValues {
  if (kind === values.kind) return values;
  const next: FormValues = { ...values, kind };

  if (kind !== "jewellery") {
    // A name filled in by the type of jewellery goes with it.
    if (isTypeLabel(values.name, values.jewelleryType)) next.name = "";
    next.jewelleryType = null;
    next.grossWeight = "";
    next.huid = "";
    next.makingCharges = "";
    next.gst = "";
  }
  if (kind === "manual") next.netWeight = "";
  else next.currentValue = "";

  const notAllowed =
    (kind === "sgb" && values.fineness !== 999) ||
    (kind === "digital" && values.fineness !== 999 && values.fineness !== 995);
  if (notAllowed) next.fineness = 999;
  return next;
}

export function nextValues(values: FormValues): FormValues {
  return {
    ...emptyValues(values.memberId),
    kind: values.kind,
    fineness: values.fineness,
    acquisition: values.acquisition,
  };
}

export function pickType(values: FormValues, type: JewelleryType): FormValues {
  const replaceable = values.name.trim() === "" || isTypeLabel(values.name, values.jewelleryType);
  if (values.jewelleryType === type) {
    return { ...values, jewelleryType: null, name: isTypeLabel(values.name, type) ? "" : values.name };
  }
  return { ...values, jewelleryType: type, name: replaceable ? JEWELLERY_TYPE_LABEL[type] : values.name };
}

export function isDirty(values: FormValues, initial: FormValues): boolean {
  return (Object.keys(values) as (keyof FormValues)[]).some((key) => values[key] !== initial[key]);
}

/** Fields under "More details", by the core's names, in screen order. */
export const MORE_FIELDS = ["grossWeightMg", "huid", "makingChargesPaise", "gstPaise", "seller", "notes"] as const;

export function hasMoreValue(values: FormValues): boolean {
  return [values.grossWeight, values.huid, values.makingCharges, values.gst, values.seller, values.notes].some(
    (text) => text !== "",
  );
}

const FIELD_ORDER = [
  "netWeightMg",
  "currentValuePaise",
  "fineness",
  "name",
  "memberId",
  "acquisition",
  "purchasePricePaise",
  "acquiredOn",
  ...MORE_FIELDS,
] as const;

export type FieldKey = (typeof FIELD_ORDER)[number];

export function firstError(errors: Errors): FieldKey | null {
  return FIELD_ORDER.find((field) => errors[field]?.length) ?? null;
}

export type InputKey = Exclude<FieldKey, "fineness" | "memberId" | "acquisition" | "acquiredOn">;

/** The text fields on screen, in the order "Next" visits them. */
export function inputOrder(kind: Kind, moreOpen: boolean): InputKey[] {
  const order: InputKey[] = [kind === "manual" ? "currentValuePaise" : "netWeightMg", "name", "purchasePricePaise"];
  if (!moreOpen) return order;
  if (kind === "jewellery") order.push("grossWeightMg", "huid", "makingChargesPaise", "gstPaise");
  order.push("seller", "notes");
  return order;
}
