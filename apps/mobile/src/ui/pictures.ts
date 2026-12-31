import type { Form } from "./form";

// Drawn by design/prototype/render.mjs. Metro needs every file named in full.
export interface PiecePictures {
  small: number;
  big: number;
}

/** By form, then by member colour. */
export const PIECES: Record<Form, readonly PiecePictures[]> = {
  necklace: [
    { small: require("../../assets/jewels/necklace-1.webp"), big: require("../../assets/jewels/necklace-1-big.webp") },
    { small: require("../../assets/jewels/necklace-2.webp"), big: require("../../assets/jewels/necklace-2-big.webp") },
    { small: require("../../assets/jewels/necklace-3.webp"), big: require("../../assets/jewels/necklace-3-big.webp") },
    { small: require("../../assets/jewels/necklace-4.webp"), big: require("../../assets/jewels/necklace-4-big.webp") },
    { small: require("../../assets/jewels/necklace-5.webp"), big: require("../../assets/jewels/necklace-5-big.webp") },
    { small: require("../../assets/jewels/necklace-6.webp"), big: require("../../assets/jewels/necklace-6-big.webp") },
  ],
  bangle: [
    { small: require("../../assets/jewels/bangle-1.webp"), big: require("../../assets/jewels/bangle-1-big.webp") },
    { small: require("../../assets/jewels/bangle-2.webp"), big: require("../../assets/jewels/bangle-2-big.webp") },
    { small: require("../../assets/jewels/bangle-3.webp"), big: require("../../assets/jewels/bangle-3-big.webp") },
    { small: require("../../assets/jewels/bangle-4.webp"), big: require("../../assets/jewels/bangle-4-big.webp") },
    { small: require("../../assets/jewels/bangle-5.webp"), big: require("../../assets/jewels/bangle-5-big.webp") },
    { small: require("../../assets/jewels/bangle-6.webp"), big: require("../../assets/jewels/bangle-6-big.webp") },
  ],
  chain: [
    { small: require("../../assets/jewels/chain-1.webp"), big: require("../../assets/jewels/chain-1-big.webp") },
    { small: require("../../assets/jewels/chain-2.webp"), big: require("../../assets/jewels/chain-2-big.webp") },
    { small: require("../../assets/jewels/chain-3.webp"), big: require("../../assets/jewels/chain-3-big.webp") },
    { small: require("../../assets/jewels/chain-4.webp"), big: require("../../assets/jewels/chain-4-big.webp") },
    { small: require("../../assets/jewels/chain-5.webp"), big: require("../../assets/jewels/chain-5-big.webp") },
    { small: require("../../assets/jewels/chain-6.webp"), big: require("../../assets/jewels/chain-6-big.webp") },
  ],
  earrings: [
    { small: require("../../assets/jewels/earrings-1.webp"), big: require("../../assets/jewels/earrings-1-big.webp") },
    { small: require("../../assets/jewels/earrings-2.webp"), big: require("../../assets/jewels/earrings-2-big.webp") },
    { small: require("../../assets/jewels/earrings-3.webp"), big: require("../../assets/jewels/earrings-3-big.webp") },
    { small: require("../../assets/jewels/earrings-4.webp"), big: require("../../assets/jewels/earrings-4-big.webp") },
    { small: require("../../assets/jewels/earrings-5.webp"), big: require("../../assets/jewels/earrings-5-big.webp") },
    { small: require("../../assets/jewels/earrings-6.webp"), big: require("../../assets/jewels/earrings-6-big.webp") },
  ],
  ring: [
    { small: require("../../assets/jewels/ring-1.webp"), big: require("../../assets/jewels/ring-1-big.webp") },
    { small: require("../../assets/jewels/ring-2.webp"), big: require("../../assets/jewels/ring-2-big.webp") },
    { small: require("../../assets/jewels/ring-3.webp"), big: require("../../assets/jewels/ring-3-big.webp") },
    { small: require("../../assets/jewels/ring-4.webp"), big: require("../../assets/jewels/ring-4-big.webp") },
    { small: require("../../assets/jewels/ring-5.webp"), big: require("../../assets/jewels/ring-5-big.webp") },
    { small: require("../../assets/jewels/ring-6.webp"), big: require("../../assets/jewels/ring-6-big.webp") },
  ],
  jewellery: [
    { small: require("../../assets/jewels/jewellery-1.webp"), big: require("../../assets/jewels/jewellery-1-big.webp") },
    { small: require("../../assets/jewels/jewellery-2.webp"), big: require("../../assets/jewels/jewellery-2-big.webp") },
    { small: require("../../assets/jewels/jewellery-3.webp"), big: require("../../assets/jewels/jewellery-3-big.webp") },
    { small: require("../../assets/jewels/jewellery-4.webp"), big: require("../../assets/jewels/jewellery-4-big.webp") },
    { small: require("../../assets/jewels/jewellery-5.webp"), big: require("../../assets/jewels/jewellery-5-big.webp") },
    { small: require("../../assets/jewels/jewellery-6.webp"), big: require("../../assets/jewels/jewellery-6-big.webp") },
  ],
  coin: [
    { small: require("../../assets/jewels/coin-1.webp"), big: require("../../assets/jewels/coin-1-big.webp") },
    { small: require("../../assets/jewels/coin-2.webp"), big: require("../../assets/jewels/coin-2-big.webp") },
    { small: require("../../assets/jewels/coin-3.webp"), big: require("../../assets/jewels/coin-3-big.webp") },
    { small: require("../../assets/jewels/coin-4.webp"), big: require("../../assets/jewels/coin-4-big.webp") },
    { small: require("../../assets/jewels/coin-5.webp"), big: require("../../assets/jewels/coin-5-big.webp") },
    { small: require("../../assets/jewels/coin-6.webp"), big: require("../../assets/jewels/coin-6-big.webp") },
  ],
  bar: [
    { small: require("../../assets/jewels/bar-1.webp"), big: require("../../assets/jewels/bar-1-big.webp") },
    { small: require("../../assets/jewels/bar-2.webp"), big: require("../../assets/jewels/bar-2-big.webp") },
    { small: require("../../assets/jewels/bar-3.webp"), big: require("../../assets/jewels/bar-3-big.webp") },
    { small: require("../../assets/jewels/bar-4.webp"), big: require("../../assets/jewels/bar-4-big.webp") },
    { small: require("../../assets/jewels/bar-5.webp"), big: require("../../assets/jewels/bar-5-big.webp") },
    { small: require("../../assets/jewels/bar-6.webp"), big: require("../../assets/jewels/bar-6-big.webp") },
  ],
  digital: [
    { small: require("../../assets/jewels/digital-1.webp"), big: require("../../assets/jewels/digital-1-big.webp") },
    { small: require("../../assets/jewels/digital-2.webp"), big: require("../../assets/jewels/digital-2-big.webp") },
    { small: require("../../assets/jewels/digital-3.webp"), big: require("../../assets/jewels/digital-3-big.webp") },
    { small: require("../../assets/jewels/digital-4.webp"), big: require("../../assets/jewels/digital-4-big.webp") },
    { small: require("../../assets/jewels/digital-5.webp"), big: require("../../assets/jewels/digital-5-big.webp") },
    { small: require("../../assets/jewels/digital-6.webp"), big: require("../../assets/jewels/digital-6-big.webp") },
  ],
  sgb: [
    { small: require("../../assets/jewels/sgb-1.webp"), big: require("../../assets/jewels/sgb-1-big.webp") },
    { small: require("../../assets/jewels/sgb-2.webp"), big: require("../../assets/jewels/sgb-2-big.webp") },
    { small: require("../../assets/jewels/sgb-3.webp"), big: require("../../assets/jewels/sgb-3-big.webp") },
    { small: require("../../assets/jewels/sgb-4.webp"), big: require("../../assets/jewels/sgb-4-big.webp") },
    { small: require("../../assets/jewels/sgb-5.webp"), big: require("../../assets/jewels/sgb-5-big.webp") },
    { small: require("../../assets/jewels/sgb-6.webp"), big: require("../../assets/jewels/sgb-6-big.webp") },
  ],
  manual: [
    { small: require("../../assets/jewels/manual-1.webp"), big: require("../../assets/jewels/manual-1-big.webp") },
    { small: require("../../assets/jewels/manual-2.webp"), big: require("../../assets/jewels/manual-2-big.webp") },
    { small: require("../../assets/jewels/manual-3.webp"), big: require("../../assets/jewels/manual-3-big.webp") },
    { small: require("../../assets/jewels/manual-4.webp"), big: require("../../assets/jewels/manual-4-big.webp") },
    { small: require("../../assets/jewels/manual-5.webp"), big: require("../../assets/jewels/manual-5-big.webp") },
    { small: require("../../assets/jewels/manual-6.webp"), big: require("../../assets/jewels/manual-6-big.webp") },
  ],
};

export interface HomePictures {
  plate: number;
  /** The engraving, on its own layers so that it can turn. */
  inner?: number;
  outer?: number;
}

/** One person's jewel, by member colour. The last three share their engraving. */
export const MEMBER_HOMES: readonly HomePictures[] = [
  {
    plate: require("../../assets/jewels/home-1.webp"),
    inner: require("../../assets/jewels/inner-1.webp"),
    outer: require("../../assets/jewels/outer-1.webp"),
  },
  {
    plate: require("../../assets/jewels/home-2.webp"),
    inner: require("../../assets/jewels/inner-2.webp"),
    outer: require("../../assets/jewels/outer-2.webp"),
  },
  {
    plate: require("../../assets/jewels/home-3.webp"),
    inner: require("../../assets/jewels/inner-3.webp"),
    outer: require("../../assets/jewels/outer-3.webp"),
  },
  {
    plate: require("../../assets/jewels/home-4.webp"),
    inner: require("../../assets/jewels/inner-3.webp"),
    outer: require("../../assets/jewels/outer-3.webp"),
  },
  {
    plate: require("../../assets/jewels/home-5.webp"),
    inner: require("../../assets/jewels/inner-3.webp"),
    outer: require("../../assets/jewels/outer-3.webp"),
  },
  {
    plate: require("../../assets/jewels/home-6.webp"),
    inner: require("../../assets/jewels/inner-3.webp"),
    outer: require("../../assets/jewels/outer-3.webp"),
  },
];

/** The whole household, small or large, and the plain one before there is any gold. */
export const HOUSEHOLD_HOMES: Record<"family" | "bigFamily" | "empty", HomePictures> = {
  family: {
    plate: require("../../assets/jewels/home-all.webp"),
    inner: require("../../assets/jewels/inner-all.webp"),
    outer: require("../../assets/jewels/outer-all.webp"),
  },
  bigFamily: {
    plate: require("../../assets/jewels/home-six.webp"),
    inner: require("../../assets/jewels/inner-six.webp"),
    outer: require("../../assets/jewels/outer-six.webp"),
  },
  empty: { plate: require("../../assets/jewels/home-empty.webp") },
};
