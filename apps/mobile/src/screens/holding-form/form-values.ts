import {
  formatGramsInput,
  formatRupeesInput,
  isRealDate,
  JEWELLERY_TYPE_LABEL,
  KIND_LABEL,
  parseDecimal,
  type Acquisition,
  type Errors,
  type Fineness,
  type Holding,
  type HoldingInput,
  type JewelleryType,
  type Kind,
} from "@tola/core";

/** How much of the date is remembered. */
export type Precision = "day" | "month" | "year" | "none";

/** What's on screen. Numbers stay as typed until they're saved. */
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
  precision: Precision;
  // Kept apart, so that going from Day to Year and back loses nothing.
  year: string;
  month: number | null;
  day: number | null;
  price: string;
  makingCharges: string;
  gst: string;
  seller: string;
  notes: string;
}

export function emptyValues(memberId: string | null): FormValues {
  return {
    kind: "jewellery",
    memberId,
    name: "",
    jewelleryType: null,
    fineness: 916,
    netWeight: "",
    grossWeight: "",
    currentValue: "",
    huid: "",
    acquisition: "purchase",
    precision: "year",
    year: "",
    month: null,
    day: null,
    price: "",
    makingCharges: "",
    gst: "",
    seller: "",
    notes: "",
  };
}

/** For "Save and add another": the next piece is often from the same person and the same shop. */
export function nextValues({ memberId, kind, fineness, acquisition }: FormValues): FormValues {
  return { ...emptyValues(memberId), kind, fineness, acquisition };
}

const grams = (mg: number | null) => (mg === null ? "" : formatGramsInput(mg));
const rupees = (paise: number | null) => (paise === null ? "" : formatRupeesInput(paise));

const PRECISION: Record<number, Precision> = { 4: "year", 7: "month", 10: "day" };

export function fromHolding(holding: Holding): FormValues {
  const { acquiredOn } = holding;
  const [year = "", month, day] = acquiredOn?.split("-") ?? [];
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
    precision: PRECISION[acquiredOn?.length ?? 0] ?? "none",
    year,
    month: month === undefined ? null : Number(month),
    day: day === undefined ? null : Number(day),
    price: rupees(holding.purchasePricePaise),
    makingCharges: rupees(holding.makingChargesPaise),
    gst: rupees(holding.gstPaise),
    seller: holding.seller ?? "",
    notes: holding.notes ?? "",
  };
}

export const hasCharges = (kind: Kind) => kind !== "manual" && kind !== "sgb";

/** The name filled in by the choice of piece. It gives way to the next choice until it's edited. */
function autoName(kind: Kind, type: JewelleryType | null): string {
  if (kind === "manual") return "";
  return type === null ? KIND_LABEL[kind] : JEWELLERY_TYPE_LABEL[type];
}

function finenessFor(kind: Kind, values: FormValues): Fineness | null {
  if (kind === "manual") return null;
  if (kind === "sgb") return 999;
  const kept = (kind === "jewellery") === (values.kind === "jewellery") ? values.fineness : null;
  if (kept !== null && (kind !== "digital" || kept === 999 || kept === 995)) return kept;
  return kind === "jewellery" ? 916 : 999;
}

/** What the first two steps pick. Clears what the new kind has no place for. */
export function choosePiece(values: FormValues, kind: Kind, jewelleryType: JewelleryType | null): FormValues {
  const untouched = values.name.trim() === "" || values.name === autoName(values.kind, values.jewelleryType);
  const jewellery = kind === "jewellery";
  const charges = hasCharges(kind);
  return {
    ...values,
    kind,
    jewelleryType,
    name: untouched ? autoName(kind, jewelleryType) : values.name,
    fineness: finenessFor(kind, values),
    netWeight: kind === "manual" ? "" : values.netWeight,
    currentValue: kind === "manual" ? values.currentValue : "",
    grossWeight: jewellery ? values.grossWeight : "",
    huid: jewellery ? values.huid : "",
    makingCharges: charges ? values.makingCharges : "",
    gst: charges ? values.gst : "",
  };
}

/** Whether leaving would lose something. Choices alone don't count while adding: they take a second to redo. */
export function wouldLose(values: FormValues, start: FormValues, editing: boolean): boolean {
  if (editing) return (Object.keys(values) as (keyof FormValues)[]).some((key) => values[key] !== start[key]);
  const { netWeight, grossWeight, currentValue, huid, year, month, day, price, makingCharges, gst, seller, notes } = values;
  const typed = [netWeight, grossWeight, currentValue, huid, year, price, makingCharges, gst, seller, notes];
  const named = values.name.trim() !== "" && values.name !== autoName(values.kind, values.jewelleryType);
  return named || month !== null || day !== null || typed.some((text) => text.trim() !== "");
}

const GRAMS = 3;
const RUPEES = 2;

/** Empty is null. Text that isn't a number is NaN, so the core answers "is invalid". */
export function typedNumber(text: string, decimals: number): number | null {
  if (text.trim() === "") return null;
  return parseDecimal(text, decimals) ?? Number.NaN;
}

export const typedWeight = (values: FormValues) => typedNumber(values.netWeight, GRAMS);

const two = (n: number) => String(n).padStart(2, "0");

export type TypedDate = { date: string | null } | { error: string };

/** The date as "2012", "2012-02" or "2012-02-14". A year left empty means it isn't known. */
export function typedDate({ precision, year: typed, month, day }: FormValues): TypedDate {
  const year = typed.trim();
  if (precision === "none" || (precision === "year" && year === "")) return { date: null };

  if (precision === "month") {
    if (year === "" && month === null) return { error: "Pick a month and year, or choose Not sure" };
    if (month === null) return { error: "Add the month, or choose Year" };
    if (year === "") return { error: "Add the year, or choose Not sure" };
  }
  if (precision === "day" && (year === "" || month === null || day === null)) {
    return { error: "Pick the date, or choose Not sure" };
  }
  if (!/^\d{4}$/.test(year) || Number(year) < 1900) return { error: "Check the year" };

  if (precision === "year" || month === null) return { date: year };
  if (precision === "month" || day === null) return { date: `${year}-${two(month)}` };
  const date = `${year}-${two(month)}-${two(day)}`;
  return isRealDate(date) ? { date } : { error: "Pick the date, or choose Not sure" };
}

/** `stored` is the piece being edited. */
export function toInput(values: FormValues, stored: Holding | null): HoldingInput {
  const { kind, acquisition } = values;
  const when = typedDate(values);
  const bought = acquisition === "purchase";
  const input: HoldingInput = {
    memberId: values.memberId,
    kind,
    name: values.name,
    acquisition,
    acquiredOn: "date" in when ? when.date : "",
    seller: values.seller.trim() || null,
    notes: values.notes.trim() || null,
  };

  if (bought) {
    input.purchasePricePaise = typedNumber(values.price, RUPEES);
  } else if (!stored || stored.acquisition === "purchase") {
    input.purchasePricePaise = null;
    input.makingChargesPaise = null;
    input.gstPaise = null;
  }
  // Otherwise nothing is sent: a price stored with a gift has no field here, so saving mustn't wipe it,
  // not even when the gift becomes an inheritance.

  if (kind === "manual") {
    input.currentValuePaise = typedNumber(values.currentValue, RUPEES);
  } else {
    input.fineness = kind === "sgb" ? 999 : values.fineness;
    input.netWeightMg = typedWeight(values);
  }
  if (bought && hasCharges(kind)) {
    input.makingChargesPaise = typedNumber(values.makingCharges, RUPEES);
    input.gstPaise = typedNumber(values.gst, RUPEES);
  }
  if (kind === "jewellery") {
    input.jewelleryType = values.jewelleryType;
    input.grossWeightMg = typedNumber(values.grossWeight, GRAMS);
    input.huid = values.huid.trim() || null;
  }
  return input;
}

/** By the core's names, in the order they're on screen. */
const FIELDS = [
  "name",
  "currentValuePaise",
  "netWeightMg",
  "fineness",
  "memberId",
  "acquisition",
  "acquiredOn",
  "purchasePricePaise",
  "makingChargesPaise",
  "gstPaise",
  "grossWeightMg",
  "huid",
  "seller",
  "notes",
] as const;

export type FieldKey = (typeof FIELDS)[number];
export type FieldErrors = Partial<Record<FieldKey, string>>;

export const CHARGE_FIELDS: FieldKey[] = ["makingChargesPaise", "gstPaise"];
export const MORE_FIELDS: FieldKey[] = ["grossWeightMg", "huid", "seller", "notes"];

export function firstError(errors: FieldErrors): FieldKey | null {
  return FIELDS.find((field) => errors[field] !== undefined) ?? null;
}

const WEIGHT = "Use a number with up to 3 decimals, like 10.5";
const HEAVY = "That's over 100 kg. Check the weight.";
const MONEY = "Use a number, like 85000";
const TOO_MUCH = "That's over ₹100 crore. Check the amount.";
const LONG = "That's too long. Make it shorter.";

function weightError(text: string): string {
  const mg = typedNumber(text, GRAMS);
  return mg !== null && mg > 0 ? HEAVY : WEIGHT;
}

function moneyError(message: string): string {
  return message === "is too large" ? TOO_MUCH : MONEY;
}

/** The core's answer in words that say what to do. */
function errorText(field: FieldKey, message: string, values: FormValues): string {
  const blank = message === "can't be blank";
  switch (field) {
    case "name":
      return blank ? "Give it a name" : LONG;
    case "netWeightMg":
      if (blank) return values.kind === "sgb" ? "Enter the units" : "Enter the weight";
      if (message === "must be at most the gross weight") return "This can't be more than the weight with stones";
      return weightError(values.netWeight);
    case "grossWeightMg":
      return weightError(values.grossWeight);
    case "currentValuePaise":
      return blank ? "Enter what it's worth" : moneyError(message);
    case "purchasePricePaise":
      if (blank) return "Enter the full amount too";
      return message === "must be greater than 0" ? "If it was free, choose Gift" : moneyError(message);
    case "makingChargesPaise":
      return message === "can't exceed the purchase price" ? "These can't be more than what you paid" : moneyError(message);
    case "gstPaise":
      return moneyError(message);
    case "acquiredOn":
      return message === "can't be in the future" ? "That date hasn't come yet" : "Check the date";
    case "huid":
      return "It has 6 letters and numbers, like AB12CD";
    case "memberId":
      return "Choose whose it is";
    case "fineness":
      return "Choose the purity";
    case "acquisition":
      return "Choose how you got it";
    case "seller":
    case "notes":
      return LONG;
  }
}

/** Every field that needs another look. Empty when the piece itself has gone. */
export function errorTexts(errors: Errors, values: FormValues): FieldErrors {
  const texts: FieldErrors = {};
  for (const field of FIELDS) {
    const message = errors[field]?.[0];
    if (message !== undefined) texts[field] = errorText(field, message, values);
  }
  return texts;
}

/** Errors that a change to one value settles. Some fields are checked against each other. */
const SETTLES: Partial<Record<keyof FormValues, FieldKey[]>> = {
  name: ["name"],
  netWeight: ["netWeightMg"],
  grossWeight: ["grossWeightMg", "netWeightMg"],
  currentValue: ["currentValuePaise"],
  fineness: ["fineness"],
  memberId: ["memberId"],
  acquisition: ["acquisition", "purchasePricePaise", "makingChargesPaise", "gstPaise"],
  precision: ["acquiredOn"],
  year: ["acquiredOn"],
  month: ["acquiredOn"],
  day: ["acquiredOn"],
  price: ["purchasePricePaise", "makingChargesPaise"],
  makingCharges: ["makingChargesPaise", "purchasePricePaise"],
  gst: ["gstPaise", "makingChargesPaise", "purchasePricePaise"],
  huid: ["huid"],
  seller: ["seller"],
  notes: ["notes"],
};

export function settle(errors: FieldErrors, changes: Partial<FormValues>): FieldErrors {
  const next = { ...errors };
  for (const key of Object.keys(changes) as (keyof FormValues)[]) {
    for (const field of SETTLES[key] ?? []) delete next[field];
  }
  return next;
}

export type InputKey = Exclude<FieldKey, "fineness" | "memberId" | "acquisition">;

/** The text fields on screen, in the order the keyboard's Next visits them. */
export function inputOrder(values: FormValues, open: { charges: boolean; more: boolean }): InputKey[] {
  const { kind, precision } = values;
  const jewellery = kind === "jewellery";
  const order: InputKey[] = ["name", kind === "manual" ? "currentValuePaise" : "netWeightMg"];
  if (precision === "year" || precision === "month") order.push("acquiredOn");
  if (values.acquisition === "purchase") {
    order.push("purchasePricePaise");
    if (hasCharges(kind) && open.charges) order.push("makingChargesPaise", "gstPaise");
  }
  if (open.more) {
    if (jewellery) order.push("grossWeightMg", "huid");
    order.push("seller", "notes");
  }
  return order;
}
