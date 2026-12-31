import { expect, test } from "vitest";

import vectors from "../../../spec/vectors/returns.json";
import { costOf, priceOn, type PriceHistory } from "./prices";
import { returns, type ReturnsPiece } from "./returns";

const history: PriceHistory = vectors.history;

test.each(vectors.prices)("price: $name", ({ date, expected }) => {
  expect(priceOn(date, history)).toEqual(expected);
});

test.each(vectors.returns)("returns: $name", ({ pieces, ratePaisePerGram, expected }) => {
  const rate = ratePaisePerGram === null ? null : { pricePaisePerGram: ratePaisePerGram, asOf: vectors.today };
  expect(returns(pieces as ReturnsPiece[], rate, history, vectors.today)).toEqual(expected);
});

test("a price that was entered is never replaced by an estimate", () => {
  const piece = {
    kind: "coin",
    fineness: 999,
    netWeightMg: 1000,
    currentValuePaise: null,
    acquiredOn: "2012-04",
    purchasePricePaise: 5,
  } as const;
  expect(costOf(piece, history)).toEqual({ costPaise: 5, estimated: false });
  expect(costOf({ ...piece, purchasePricePaise: null }, history)).toEqual({ costPaise: 280000, estimated: true });
});
