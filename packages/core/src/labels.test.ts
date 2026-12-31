import { expect, test } from "vitest";
import {
  ACQUISITION_LABEL,
  JEWELLERY_TYPE_LABEL,
  KIND_GROUP_LABEL,
  KIND_LABEL,
  RELATION_LABEL,
} from "./labels";

test("kind, relation and acquisition labels", () => {
  expect(KIND_LABEL).toEqual({
    jewellery: "Jewellery",
    coin: "Coin",
    bar: "Bar",
    digital: "Digital gold",
    sgb: "Gold bond",
    manual: "Something else",
  });
  expect(KIND_GROUP_LABEL).toEqual({
    jewellery: "Jewellery",
    coin: "Coins",
    bar: "Bars",
    digital: "Digital gold",
    sgb: "Gold bonds",
    manual: "Other",
  });
  expect(RELATION_LABEL).toEqual({
    self: "You",
    spouse: "Spouse",
    child: "Child",
    parent: "Parent",
    sibling: "Sibling",
    other: "Other",
  });
  expect(ACQUISITION_LABEL).toEqual({
    purchase: "Purchase",
    gift: "Gift",
    inheritance: "Inheritance",
  });
  expect(JEWELLERY_TYPE_LABEL.necklace).toBe("Necklace");
  expect(JEWELLERY_TYPE_LABEL.earrings).toBe("Earrings");
});
