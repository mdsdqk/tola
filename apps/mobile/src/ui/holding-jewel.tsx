import { Image } from "expo-image";

import { useTheme } from "../theme";
import type { Form } from "./form";

type Pictures = Record<Form, { light: number; dark: number }>;

const SMALL: Pictures = {
  necklace: {
    light: require("../../assets/jewels/necklace-light.webp"),
    dark: require("../../assets/jewels/necklace-dark.webp"),
  },
  bangle: {
    light: require("../../assets/jewels/bangle-light.webp"),
    dark: require("../../assets/jewels/bangle-dark.webp"),
  },
  chain: {
    light: require("../../assets/jewels/chain-light.webp"),
    dark: require("../../assets/jewels/chain-dark.webp"),
  },
  earrings: {
    light: require("../../assets/jewels/earrings-light.webp"),
    dark: require("../../assets/jewels/earrings-dark.webp"),
  },
  ring: {
    light: require("../../assets/jewels/ring-light.webp"),
    dark: require("../../assets/jewels/ring-dark.webp"),
  },
  coin: {
    light: require("../../assets/jewels/coin-light.webp"),
    dark: require("../../assets/jewels/coin-dark.webp"),
  },
  bar: {
    light: require("../../assets/jewels/bar-light.webp"),
    dark: require("../../assets/jewels/bar-dark.webp"),
  },
  digital: {
    light: require("../../assets/jewels/digital-light.webp"),
    dark: require("../../assets/jewels/digital-dark.webp"),
  },
  sgb: {
    light: require("../../assets/jewels/sgb-light.webp"),
    dark: require("../../assets/jewels/sgb-dark.webp"),
  },
  manual: {
    light: require("../../assets/jewels/manual-light.webp"),
    dark: require("../../assets/jewels/manual-dark.webp"),
  },
  jewellery: {
    light: require("../../assets/jewels/jewellery-light.webp"),
    dark: require("../../assets/jewels/jewellery-dark.webp"),
  },
};

const LARGE: Pictures = {
  necklace: {
    light: require("../../assets/jewels/necklace-large-light.webp"),
    dark: require("../../assets/jewels/necklace-large-dark.webp"),
  },
  bangle: {
    light: require("../../assets/jewels/bangle-large-light.webp"),
    dark: require("../../assets/jewels/bangle-large-dark.webp"),
  },
  chain: {
    light: require("../../assets/jewels/chain-large-light.webp"),
    dark: require("../../assets/jewels/chain-large-dark.webp"),
  },
  earrings: {
    light: require("../../assets/jewels/earrings-large-light.webp"),
    dark: require("../../assets/jewels/earrings-large-dark.webp"),
  },
  ring: {
    light: require("../../assets/jewels/ring-large-light.webp"),
    dark: require("../../assets/jewels/ring-large-dark.webp"),
  },
  coin: {
    light: require("../../assets/jewels/coin-large-light.webp"),
    dark: require("../../assets/jewels/coin-large-dark.webp"),
  },
  bar: {
    light: require("../../assets/jewels/bar-large-light.webp"),
    dark: require("../../assets/jewels/bar-large-dark.webp"),
  },
  digital: {
    light: require("../../assets/jewels/digital-large-light.webp"),
    dark: require("../../assets/jewels/digital-large-dark.webp"),
  },
  sgb: {
    light: require("../../assets/jewels/sgb-large-light.webp"),
    dark: require("../../assets/jewels/sgb-large-dark.webp"),
  },
  manual: {
    light: require("../../assets/jewels/manual-large-light.webp"),
    dark: require("../../assets/jewels/manual-large-dark.webp"),
  },
  jewellery: {
    light: require("../../assets/jewels/jewellery-large-light.webp"),
    dark: require("../../assets/jewels/jewellery-large-dark.webp"),
  },
};

export type HoldingJewelProps = {
  form: Form;
  size: number;
};

export function HoldingJewel({ form, size }: HoldingJewelProps) {
  const { mode } = useTheme();
  return (
    <Image
      source={(size > 80 ? LARGE : SMALL)[form][mode]}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
