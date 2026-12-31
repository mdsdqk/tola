import { type Holding, type PriceHistory, returns, valueHolding } from "@tola/core";

import type { MemberRow, PieceDetail } from "@/data";

export const asha: MemberRow = { id: "asha", name: "Asha", relation: "self", index: 0, heldCount: 1, soldCount: 0 };

export const history: PriceHistory = { months: { "2019-04": 300_000, "2025-01": 800_000 }, financialYears: {} };

const deductions = { jewellery: 1000, coin: 300, bar: 200, digital: 300, sgb: 0 };
const today = "2026-12-31";
const necklace: Holding = {
  id: "h1",
  memberId: "asha",
  kind: "jewellery",
  name: "Wedding necklace",
  jewelleryType: "necklace",
  fineness: 916,
  grossWeightMg: null,
  netWeightMg: 10_000,
  huid: null,
  currentValuePaise: null,
  acquisition: "purchase",
  acquiredOn: "2019-04-14",
  purchasePricePaise: 4_000_000,
  makingChargesPaise: null,
  gstPaise: null,
  seller: null,
  notes: null,
  status: "held",
  soldOn: null,
  salePricePaise: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

/** A piece as the data layer gives it, worked out by the core. */
export function testPiece(changes: Partial<Holding> = {}, { priced = true } = {}): PieceDetail {
  const holding = { ...necklace, ...changes };
  const rate = priced ? { id: "r1", pricePaisePerGram: 1_000_000, asOf: "2026-12-31T04:00:00.000Z" } : null;
  return {
    holding,
    member: asha,
    rate,
    history,
    valuation: valueHolding(holding, rate, deductions),
    returns: returns(holding.status === "held" ? [holding] : [], rate, history, today),
  };
}
