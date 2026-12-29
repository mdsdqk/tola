import { parseDecimal } from "@tola/core";

/** What recordSale takes. Text that isn't a number becomes NaN, so the core answers "is invalid". */
export function saleInput(soldOn: string | null, price: string) {
  const salePricePaise = price.trim() === "" ? null : (parseDecimal(price, 2) ?? Number.NaN);
  return { soldOn, salePricePaise };
}
