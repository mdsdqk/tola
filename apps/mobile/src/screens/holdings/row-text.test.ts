import { expect, test } from "vitest";

import type { HoldingRow, MemberRow } from "@/data";

import { holdingMeta, holdingRowText } from "./row-text";

const asha: MemberRow = {
  id: "asha",
  name: "Asha",
  relation: "self",
  index: 0,
  heldCount: 2,
  soldCount: 1,
};

const ravi: MemberRow = {
  id: "ravi",
  name: "Ravi",
  relation: "spouse",
  index: 1,
  heldCount: 1,
  soldCount: 0,
};

function row(partial: {
  member?: MemberRow;
  holding?: Partial<HoldingRow["holding"]>;
  valuation?: Partial<HoldingRow["valuation"]>;
}): HoldingRow {
  const member = partial.member ?? asha;
  return {
    member,
    holding: {
      id: "h1",
      memberId: member.id,
      kind: "jewellery",
      name: "Wedding necklace",
      jewelleryType: "necklace",
      fineness: 916,
      grossWeightMg: null,
      netWeightMg: 10000,
      huid: null,
      currentValuePaise: null,
      acquisition: "purchase",
      acquiredOn: null,
      purchasePricePaise: 8_500_000,
      makingChargesPaise: null,
      gstPaise: null,
      seller: null,
      notes: null,
      status: "held",
      soldOn: null,
      salePricePaise: null,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      ...partial.holding,
    },
    valuation: {
      rateAsOf: "2026-12-02T04:00:00.000Z",
      pureGoldMg: 9160,
      marketValuePaise: 9_169_169,
      buybackValuePaise: 8_252_252,
      costBasisPaise: 8_500_000,
      gainPaise: 669_169,
      sunkChargesPaise: null,
      realizedGainPaise: null,
      ...partial.valuation,
    },
  };
}

test("meta lines match the list wording", () => {
  expect(holdingMeta(row({}))).toBe("Asha · 22K · 10.000 g");
  expect(
    holdingMeta(
      row({
        holding: { name: "Gift ring", jewelleryType: "ring", fineness: 750, netWeightMg: 4000, acquisition: "gift" },
      }),
    ),
  ).toBe("Asha · 18K · 4.000 g · Gift");
  expect(
    holdingMeta(
      row({
        holding: { acquisition: "inheritance" },
      }),
    ),
  ).toBe("Asha · 22K · 10.000 g · Inherited");
  expect(
    holdingMeta(
      row({
        holding: {
          name: "Gold ETF",
          kind: "manual",
          jewelleryType: null,
          fineness: null,
          netWeightMg: null,
          currentValuePaise: 2_500_000,
        },
      }),
    ),
  ).toBe("Asha · Manual");
  expect(holdingMeta(row({ member: ravi, holding: { kind: "coin", jewelleryType: null, fineness: 999, netWeightMg: 5000 } }))).toBe(
    "Ravi · 24K · 5.000 g",
  );
});

test("held rows show value and gain, or No cost", () => {
  const held = holdingRowText(row({}));
  expect(held.value).toBe("₹91,692");
  expect(held.below).toBe("+₹6,692");
  expect(held.belowTone).toBe("gain");

  const noCost = holdingRowText(
    row({
      holding: { purchasePricePaise: null },
      valuation: { costBasisPaise: null, gainPaise: null, marketValuePaise: 3_003_003 },
    }),
  );
  expect(noCost.value).toBe("₹30,030");
  expect(noCost.below).toBe("No cost");
  expect(noCost.belowTone).toBe("muted");
});

test("with no rate, pure gold replaces the value and nothing sits below", () => {
  const text = holdingRowText(
    row({
      valuation: {
        rateAsOf: null,
        marketValuePaise: null,
        buybackValuePaise: null,
        gainPaise: null,
        pureGoldMg: 9160,
      },
    }),
  );
  expect(text.value).toBe("9.160 g");
  expect(text.below).toBeNull();
});

test("sold rows show the sale price and the realised gain", () => {
  const text = holdingRowText(
    row({
      holding: { status: "sold", salePricePaise: 9_000_050, soldOn: "2026-12-01" },
      valuation: { gainPaise: null, realizedGainPaise: 500_050, marketValuePaise: null },
    }),
  );
  expect(text.sold).toBe(true);
  expect(text.value).toBe("₹90,000.50");
  expect(text.below).toBe("+₹5,001");
});

test("the accessibility label is one sentence in words", () => {
  expect(holdingRowText(row({})).accessibilityLabel).toBe(
    "Wedding necklace, Asha, 22 karat, 10.000 grams, 91692 rupees, plus 6692 rupees",
  );
  expect(
    holdingRowText(
      row({
        holding: { purchasePricePaise: null, acquisition: "gift", name: "Gift ring" },
        valuation: { gainPaise: null, marketValuePaise: 3_003_003 },
      }),
    ).accessibilityLabel,
  ).toBe("Gift ring, Asha, 22 karat, 10.000 grams, gift, 30030 rupees, no cost");
});
