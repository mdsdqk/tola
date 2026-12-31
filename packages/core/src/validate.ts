import {
  ACQUISITIONS,
  FINENESSES,
  JEWELLERY_TYPES,
  KINDS,
  RELATIONS,
  type Acquisition,
  type Deductions,
  type Errors,
  type Fineness,
  type HoldingFields,
  type HoldingInput,
  type JewelleryType,
  type Kind,
  type Relation,
  type Result,
  type Sale,
  type WeightKind,
} from "./types";
import { isAfterDay, isPartialDate, isRealDate } from "./time";

const WEIGHT_KINDS: WeightKind[] = ["jewellery", "coin", "bar", "digital", "sgb"];
const MAX_WEIGHT_MG = 100_000_000;
/** ₹100 crore. Beyond it the amount is a slip. */
const MAX_PAISE = 100_000_000_000;
const HUID_RE = /^[A-Za-z0-9]{6}$/;

function missing(value: unknown): boolean {
  return value === null || value === undefined;
}

function add(errors: Errors, field: string, message: string): void {
  const list = errors[field];
  if (list) list.push(message);
  else errors[field] = [message];
}

function fail<T>(errors: Errors): Result<T> {
  return { ok: false, errors };
}

function isKind(value: unknown): value is Kind {
  return typeof value === "string" && (KINDS as readonly string[]).includes(value);
}

function isFineness(value: unknown): value is Fineness {
  return typeof value === "number" && (FINENESSES as readonly number[]).includes(value);
}

function isAcquisition(value: unknown): value is Acquisition {
  return typeof value === "string" && (ACQUISITIONS as readonly string[]).includes(value);
}

function isJewelleryType(value: unknown): value is JewelleryType {
  return (
    typeof value === "string" && (JEWELLERY_TYPES as readonly string[]).includes(value)
  );
}

function isRelation(value: unknown): value is Relation {
  return typeof value === "string" && (RELATIONS as readonly string[]).includes(value);
}

function asTrimmedString(value: unknown): string | null {
  return typeof value === "string" ? value.trim() : null;
}

function readInteger(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isInteger(value) || !Number.isSafeInteger(value)) {
    return null;
  }
  return value;
}

function allowedFineness(kind: Kind, fineness: Fineness): boolean {
  if (kind === "digital") return fineness === 999 || fineness === 995;
  if (kind === "sgb") return fineness === 999;
  if (kind === "manual") return false;
  return true;
}

function checkWeight(
  errors: Errors,
  field: string,
  value: unknown,
  required: boolean,
): number | null {
  if (missing(value)) {
    if (required) add(errors, field, "can't be blank");
    return null;
  }
  const n = readInteger(value);
  if (n === null) {
    add(errors, field, "is invalid");
    return null;
  }
  if (n <= 0) {
    add(errors, field, "must be greater than 0");
    return null;
  }
  if (n > MAX_WEIGHT_MG) {
    add(errors, field, "is invalid");
    return null;
  }
  return n;
}

function checkNonNegativePaise(
  errors: Errors,
  field: string,
  value: unknown,
  required: boolean,
): number | null {
  if (missing(value)) {
    if (required) add(errors, field, "can't be blank");
    return null;
  }
  const n = readInteger(value);
  if (n === null) {
    add(errors, field, "is invalid");
    return null;
  }
  if (n < 0) {
    add(errors, field, "can't be negative");
    return null;
  }
  if (n > MAX_PAISE) {
    add(errors, field, "is too large");
    return null;
  }
  return n;
}

function checkOptionalText(
  errors: Errors,
  field: string,
  value: unknown,
  max: number,
): string | null {
  if (missing(value)) return null;
  const text = asTrimmedString(value);
  if (text === null) {
    add(errors, field, "is invalid");
    return null;
  }
  if (text.length === 0) return null;
  if (text.length > max) {
    add(errors, field, "is too long");
    return null;
  }
  return text;
}

export function validateHolding(
  input: HoldingInput,
  context: { today: string; memberIds: string[] },
): Result<HoldingFields> {
  const errors: Errors = {};

  let memberId: string | null = null;
  if (missing(input.memberId) || input.memberId === "") {
    add(errors, "memberId", "can't be blank");
  } else if (typeof input.memberId !== "string" || !context.memberIds.includes(input.memberId)) {
    add(errors, "memberId", "is invalid");
  } else {
    memberId = input.memberId;
  }

  let kind: Kind | null = null;
  if (missing(input.kind) || input.kind === "") {
    add(errors, "kind", "can't be blank");
  } else if (!isKind(input.kind)) {
    add(errors, "kind", "is invalid");
  } else {
    kind = input.kind;
  }

  let name: string | null = null;
  if (missing(input.name)) {
    add(errors, "name", "can't be blank");
  } else {
    const trimmed = asTrimmedString(input.name);
    if (trimmed === null) add(errors, "name", "is invalid");
    else if (trimmed.length === 0) add(errors, "name", "can't be blank");
    else if (trimmed.length > 120) add(errors, "name", "is too long");
    else name = trimmed;
  }

  let acquisition: Acquisition | null = null;
  if (missing(input.acquisition) || input.acquisition === "") {
    add(errors, "acquisition", "can't be blank");
  } else if (!isAcquisition(input.acquisition)) {
    add(errors, "acquisition", "is invalid");
  } else {
    acquisition = input.acquisition;
  }

  let acquiredOn: string | null = null;
  if (!missing(input.acquiredOn) && input.acquiredOn !== "") {
    if (typeof input.acquiredOn !== "string" || !isPartialDate(input.acquiredOn)) {
      add(errors, "acquiredOn", "is invalid");
    } else if (isAfterDay(input.acquiredOn, context.today)) {
      add(errors, "acquiredOn", "can't be in the future");
    } else {
      acquiredOn = input.acquiredOn;
    }
  }

  const seller = checkOptionalText(errors, "seller", input.seller, 120);
  const notes = checkOptionalText(errors, "notes", input.notes, 2000);

  let purchasePricePaise: number | null = null;
  if (!missing(input.purchasePricePaise)) {
    const n = readInteger(input.purchasePricePaise);
    if (n === null) add(errors, "purchasePricePaise", "is invalid");
    else if (n <= 0) add(errors, "purchasePricePaise", "must be greater than 0");
    else if (n > MAX_PAISE) add(errors, "purchasePricePaise", "is too large");
    else purchasePricePaise = n;
  }

  const makingChargesPaise = checkNonNegativePaise(
    errors,
    "makingChargesPaise",
    input.makingChargesPaise,
    false,
  );
  const gstPaise = checkNonNegativePaise(errors, "gstPaise", input.gstPaise, false);

  const chargesGiven = !missing(input.makingChargesPaise) || !missing(input.gstPaise);
  if (missing(input.purchasePricePaise) && chargesGiven) {
    add(errors, "purchasePricePaise", "can't be blank");
  }

  if (
    purchasePricePaise !== null &&
    !errors.makingChargesPaise &&
    !errors.gstPaise &&
    (makingChargesPaise ?? 0) + (gstPaise ?? 0) > purchasePricePaise
  ) {
    add(errors, "makingChargesPaise", "can't exceed the purchase price");
  }

  let jewelleryType: JewelleryType | null = null;
  let fineness: Fineness | null = null;
  let grossWeightMg: number | null = null;
  let netWeightMg: number | null = null;
  let huid: string | null = null;
  let currentValuePaise: number | null = null;

  if (kind !== null) {
    const jewellery = kind === "jewellery";
    const manual = kind === "manual";
    const weightKind = kind !== "manual";

    if (!missing(input.jewelleryType)) {
      if (!jewellery) add(errors, "jewelleryType", "is not allowed for this kind");
      else if (!isJewelleryType(input.jewelleryType)) {
        add(errors, "jewelleryType", "is invalid");
      } else jewelleryType = input.jewelleryType;
    }

    if (weightKind) {
      if (missing(input.fineness)) add(errors, "fineness", "can't be blank");
      else if (!isFineness(input.fineness) || !allowedFineness(kind, input.fineness)) {
        add(errors, "fineness", "is invalid");
      } else fineness = input.fineness;

      netWeightMg = checkWeight(errors, "netWeightMg", input.netWeightMg, true);
    } else {
      if (!missing(input.fineness)) add(errors, "fineness", "is not allowed for this kind");
      if (!missing(input.netWeightMg)) {
        add(errors, "netWeightMg", "is not allowed for this kind");
      }
    }

    if (!missing(input.grossWeightMg)) {
      if (!jewellery) add(errors, "grossWeightMg", "is not allowed for this kind");
      else grossWeightMg = checkWeight(errors, "grossWeightMg", input.grossWeightMg, false);
    }

    if (
      jewellery &&
      netWeightMg !== null &&
      grossWeightMg !== null &&
      netWeightMg > grossWeightMg
    ) {
      add(errors, "netWeightMg", "must be at most the gross weight");
    }

    if (!missing(input.huid) && input.huid !== "") {
      if (!jewellery) add(errors, "huid", "is not allowed for this kind");
      else if (typeof input.huid !== "string" || !HUID_RE.test(input.huid)) {
        add(errors, "huid", "is invalid");
      } else huid = input.huid.toUpperCase();
    }

    if (manual) {
      currentValuePaise = checkNonNegativePaise(
        errors,
        "currentValuePaise",
        input.currentValuePaise,
        true,
      );
    } else if (!missing(input.currentValuePaise)) {
      add(errors, "currentValuePaise", "is not allowed for this kind");
    }
  }

  if (Object.keys(errors).length > 0) return fail(errors);

  return {
    ok: true,
    value: {
      memberId: memberId as string,
      kind: kind as Kind,
      name: name as string,
      jewelleryType,
      fineness,
      grossWeightMg,
      netWeightMg,
      huid,
      currentValuePaise,
      acquisition: acquisition as Acquisition,
      acquiredOn,
      purchasePricePaise,
      makingChargesPaise: missing(input.makingChargesPaise) ? null : makingChargesPaise,
      gstPaise: missing(input.gstPaise) ? null : gstPaise,
      seller,
      notes,
    },
  };
}

export function validateSale(
  input: { soldOn?: unknown; salePricePaise?: unknown },
  context: { today: string },
): Result<Sale> {
  const errors: Errors = {};
  let soldOn: string | null = null;
  let salePricePaise: number | null = null;

  if (missing(input.soldOn) || input.soldOn === "") {
    add(errors, "soldOn", "can't be blank");
  } else if (typeof input.soldOn !== "string" || !isRealDate(input.soldOn)) {
    add(errors, "soldOn", "is invalid");
  } else if (input.soldOn > context.today) {
    add(errors, "soldOn", "can't be in the future");
  } else {
    soldOn = input.soldOn;
  }

  if (missing(input.salePricePaise) || input.salePricePaise === "") {
    add(errors, "salePricePaise", "can't be blank");
  } else {
    const n = readInteger(input.salePricePaise);
    if (n === null) add(errors, "salePricePaise", "is invalid");
    else if (n < 0) add(errors, "salePricePaise", "can't be negative");
    else if (n > MAX_PAISE) add(errors, "salePricePaise", "is too large");
    else salePricePaise = n;
  }

  if (Object.keys(errors).length > 0) return fail(errors);
  return { ok: true, value: { soldOn: soldOn as string, salePricePaise: salePricePaise as number } };
}

export function validateMember(
  input: { name?: unknown; relation?: unknown },
  context: { otherNames: string[]; isSelf: boolean },
): Result<{ name: string; relation: Relation }> {
  const errors: Errors = {};
  let name: string | null = null;
  let relation: Relation | null = null;

  if (missing(input.name)) {
    add(errors, "name", "can't be blank");
  } else {
    const trimmed = asTrimmedString(input.name);
    if (trimmed === null) add(errors, "name", "is invalid");
    else if (trimmed.length === 0) add(errors, "name", "can't be blank");
    else if (trimmed.length > 80) add(errors, "name", "is too long");
    else {
      const taken = context.otherNames.some(
        (other) => other.trim().toLowerCase() === trimmed.toLowerCase(),
      );
      if (taken) add(errors, "name", "has already been taken");
      else name = trimmed;
    }
  }

  if (missing(input.relation) || input.relation === "") {
    add(errors, "relation", "can't be blank");
  } else if (!isRelation(input.relation)) {
    add(errors, "relation", "is invalid");
  } else if (context.isSelf && input.relation !== "self") {
    add(errors, "relation", "is invalid");
  } else if (!context.isSelf && input.relation === "self") {
    add(errors, "relation", "is invalid");
  } else {
    relation = input.relation;
  }

  if (Object.keys(errors).length > 0) return fail(errors);
  return { ok: true, value: { name: name as string, relation: relation as Relation } };
}

export function validateDeductions(input: Record<string, unknown>): Result<Deductions> {
  const errors: Errors = {};
  const value = {} as Deductions;

  for (const kind of WEIGHT_KINDS) {
    const raw = input[kind];
    if (missing(raw) || raw === "") {
      add(errors, kind, "can't be blank");
      continue;
    }
    const n = readInteger(raw);
    if (n === null || n < 0 || n > 10000) {
      add(errors, kind, "is invalid");
      continue;
    }
    value[kind] = n;
  }

  if (Object.keys(errors).length > 0) return fail(errors);
  return { ok: true, value };
}
