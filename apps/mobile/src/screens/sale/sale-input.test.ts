import { validateSale } from "@tola/core";
import { describe, expect, it } from "vitest";

import { saleInput } from "./sale-input";

const context = { today: "2026-12-25" };

describe("saleInput", () => {
  it("turns rupees into paise", () => {
    expect(validateSale(saleInput("2026-11-30", "84,000.50"), context)).toEqual({
      ok: true,
      value: { soldOn: "2026-11-30", salePricePaise: 8_400_050 },
    });
  });

  it("lets the core report blank and bad prices", () => {
    const blank = validateSale(saleInput("2026-11-30", " "), context);
    const bad = validateSale(saleInput("2026-11-30", "8x"), context);
    expect(blank.ok ? null : blank.errors.salePricePaise).toEqual(["can't be blank"]);
    expect(bad.ok ? null : bad.errors.salePricePaise).toEqual(["is invalid"]);
  });
});
