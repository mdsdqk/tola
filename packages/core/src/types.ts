export const KINDS = ["jewellery", "coin", "bar", "digital", "sgb", "manual"] as const;
export type Kind = (typeof KINDS)[number];

/** Kinds that are valued by weight, and so have a buyback deduction. */
export type WeightKind = Exclude<Kind, "manual">;

export const FINENESSES = [999, 995, 916, 875, 750, 585, 375] as const;
export type Fineness = (typeof FINENESSES)[number];

export const JEWELLERY_TYPES = ["necklace", "bangle", "chain", "earrings", "ring"] as const;
export type JewelleryType = (typeof JEWELLERY_TYPES)[number];

export const ACQUISITIONS = ["purchase", "gift", "inheritance"] as const;
export type Acquisition = (typeof ACQUISITIONS)[number];

export const RELATIONS = ["self", "spouse", "child", "parent", "sibling", "other"] as const;
export type Relation = (typeof RELATIONS)[number];

export type HoldingStatus = "held" | "sold";

/** Keyed by field name. Every failing field is reported at once. */
export type Errors = Record<string, string[]>;
export type Result<T> = { ok: true; value: T } | { ok: false; errors: Errors };

/** What a person can enter about a holding. Fields that don't apply to the kind are null. */
export interface HoldingFields {
  memberId: string;
  kind: Kind;
  name: string;
  jewelleryType: JewelleryType | null;
  fineness: Fineness | null;
  grossWeightMg: number | null;
  netWeightMg: number | null;
  huid: string | null;
  currentValuePaise: number | null;
  acquisition: Acquisition;
  acquiredOn: string | null;
  purchasePricePaise: number | null;
  makingChargesPaise: number | null;
  gstPaise: number | null;
  seller: string | null;
  notes: string | null;
}

/** Unchecked input. null and undefined both count as not sent. */
export type HoldingInput = { [K in keyof HoldingFields]?: unknown };

export interface Sale {
  soldOn: string;
  salePricePaise: number;
}

export interface Holding extends HoldingFields {
  id: string;
  status: HoldingStatus;
  soldOn: string | null;
  salePricePaise: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Member {
  id: string;
  name: string;
  relation: Relation;
}

/** Paise per gram of 999 gold. */
export interface Rate {
  pricePaisePerGram: number;
  asOf: string;
}

/** Buyback deduction in basis points for each weight-based kind. */
export type Deductions = Record<WeightKind, number>;

export type ValuationInput = Pick<
  Holding,
  | "kind"
  | "fineness"
  | "netWeightMg"
  | "currentValuePaise"
  | "purchasePricePaise"
  | "makingChargesPaise"
  | "gstPaise"
  | "status"
  | "salePricePaise"
>;

export interface Valuation {
  rateAsOf: string | null;
  pureGoldMg: number | null;
  marketValuePaise: number | null;
  buybackValuePaise: number | null;
  costBasisPaise: number | null;
  gainPaise: number | null;
  sunkChargesPaise: number | null;
  realizedGainPaise: number | null;
}

export interface SummaryGroup {
  holdingsCount: number;
  unvaluedCount: number;
  pureGoldMg: number;
  marketValuePaise: number;
  buybackValuePaise: number;
  costBasisPaise: number;
  unrealizedGainPaise: number;
}

export interface FinenessGroup {
  fineness: Fineness;
  karat: string;
  netWeightMg: number;
  pureGoldMg: number;
  marketValuePaise: number | null;
}

export interface Summary {
  totals: SummaryGroup;
  byMember: (SummaryGroup & { memberId: string; name: string; relation: Relation })[];
  byKind: (SummaryGroup & { kind: Kind })[];
  byFineness: FinenessGroup[];
}
