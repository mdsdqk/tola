import { describe, expect, it } from "vitest";

import { whereMoneyWent } from "./bill";
import type { PriceHistory } from "./prices";

const rate = { pricePaisePerGram: 999_000, asOf: "2026-12-30T04:00:00.000Z" };
const history: PriceHistory = { months: { "2012-02": 249_750, "2021-06": 499_500 }, financialYears: {} };

const chain = {
  kind: "jewellery" as const,
  fineness: 916 as const,
  netWeightMg: 10_000,
  currentValuePaise: null,
  acquisition: "purchase" as const,
  acquiredOn: "2021-06-12",
  purchasePricePaise: 5_153_200,
  makingChargesPaise: 536_000,
  gstPaise: 150_100,
};

describe("whereMoneyWent", () => {
  it("uses the amounts from the bill, and adds up to what was paid", () => {
    // Worth now: 10 g of 916 at 9,990 for 999 is 91,600.
    expect(whereMoneyWent(chain, rate, history)).toEqual({
      goldPaise: 4_467_100,
      makingPaise: 536_000,
      taxPaise: 150_100,
      chargesPaise: 686_100,
      estimated: false,
      gst: true,
      goldChangePaise: 4_692_900,
      changePaise: 4_006_800,
    });
  });

  it("works the gold out from the price then", () => {
    const noBill = { ...chain, makingChargesPaise: null, gstPaise: null };
    // 10 g of 916 at 4,995 is 45,800.
    expect(whereMoneyWent(noBill, rate, history)).toMatchObject({
      goldPaise: 4_580_000,
      chargesPaise: 573_200,
      makingPaise: null,
      estimated: true,
    });
    expect(whereMoneyWent({ ...noBill, acquiredOn: "2021-06" }, rate, history)?.goldPaise).toBe(4_580_000);
  });

  it("says nothing when there's nothing sure to say", () => {
    const noBill = { ...chain, makingChargesPaise: null, gstPaise: null };
    expect(whereMoneyWent({ ...noBill, acquiredOn: "2021" }, rate, history)).toBeNull();
    expect(whereMoneyWent({ ...noBill, acquiredOn: null }, rate, history)).toBeNull();
    expect(whereMoneyWent({ ...noBill, acquiredOn: "2021-07" }, rate, history)).toBeNull();
    expect(whereMoneyWent({ ...noBill, purchasePricePaise: 4_600_000 }, rate, history)).toBeNull();
    expect(whereMoneyWent({ ...noBill, purchasePricePaise: 4_000_000 }, rate, history)).toBeNull();
    expect(whereMoneyWent({ ...chain, purchasePricePaise: null }, rate, history)).toBeNull();
    expect(whereMoneyWent({ ...chain, acquisition: "gift" }, rate, history)).toBeNull();
    expect(whereMoneyWent({ ...noBill, kind: "sgb", fineness: 999 }, rate, history)).toBeNull();
  });

  it("knows when GST began", () => {
    const gst = (acquiredOn: string | null) => whereMoneyWent({ ...chain, acquiredOn }, rate, history)?.gst;
    expect([gst("2017-06-30"), gst("2017-06"), gst("2016")]).toEqual([false, false, false]);
    expect([gst("2017-07-01"), gst("2017-07"), gst("2017"), gst(null)]).toEqual([true, true, true, true]);
  });

  it("says so when the gold has grown less than the charges", () => {
    const low = { ...rate, pricePaisePerGram: 499_500 };
    expect(whereMoneyWent(chain, low, history)).toMatchObject({ goldChangePaise: 112_900, changePaise: -573_200 });
  });
});
