import { Playfair_500Medium } from "@expo-google-fonts/playfair/500Medium";
import { YsabeauOffice_400Regular } from "@expo-google-fonts/ysabeau-office/400Regular";
import { YsabeauOffice_500Medium } from "@expo-google-fonts/ysabeau-office/500Medium";
import { YsabeauOffice_600SemiBold } from "@expo-google-fonts/ysabeau-office/600SemiBold";
import type { Kind } from "@tola/core";

// From DESIGN.md, which says what each one is for.
const color = {
  bg: "#ffffff",
  pressed: "#eef1ef",
  border: "#dcdfde",
  dash: "#c9d1cf",
  fieldBorder: "#957e4b",
  text: "#1d2a2c",
  textMuted: "#536062",
  accent: "#2a4f53",
  accentStrong: "#1f3e41",
  accentSoft: "#e4eeec",
  onAccent: "#ffffff",
  goldMark: "#b8862f",
  sand: "#f3e4c3",
  rateGold: "#f3dfa9",
  rateGoldPale: "#f9efd2",
  rateText: "#5d4d22",
  rateLine: "#94702f",
  notice: "#f7efdc",
  noticeText: "#6b4e12",
  positive: "#2c6b48",
  negative: "#9c3328",
  negativeSoft: "#f5e6e4",
  gold: "#cfa950",
  charges: "#b4694f",
  // Behind a sheet or a dialog.
  scrim: "#000000aa",
};

export type ColorToken = keyof typeof color;
export type Colors = Record<ColorToken, string>;

const MEMBERS = ["#2b6a72", "#b4694f", "#cfa950", "#6f8f86", "#3a4279", "#8d8574"];
const MEMBER_TINTS = ["#cfe3e1", "#f3d9cb", "#f6e4b4", "#dae6e1", "#dcdff0", "#e9e5dc"];
const KARATS: Record<string, string> = {
  "24K": "#e0bd5c",
  "22K": "#c9973f",
  "21K": "#bd8a42",
  "18K": "#a97748",
  "14K": "#8c5f45",
  "9K": "#6f4c3e",
};
const NO_PURITY = "#b9bfbd";
const KINDS: Record<Kind, string> = {
  jewellery: "#2b6a72",
  coin: "#cfa950",
  bar: "#b4694f",
  digital: "#6f8f86",
  sgb: "#3a4279",
  manual: "#b9b2a6",
};

const theme = {
  color: color as Colors,
  memberColor: (index: number) => MEMBERS[index % MEMBERS.length] ?? color.accent,
  memberTint: (index: number) => MEMBER_TINTS[index % MEMBER_TINTS.length] ?? color.sand,
  /** By label, as "22K". */
  purityColor: (karat: string) => KARATS[karat] ?? NO_PURITY,
  kindColor: (kind: Kind) => KINDS[kind],
};

export type Theme = typeof theme;

/** Light only for now. Still a hook, so that a second look can come without touching the screens. */
export function useTheme(): Theme {
  return theme;
}

/** A token name, or a colour already taken from the theme (a member's or a purity's). */
export type ColorValue = ColorToken | (string & {});

export function resolveColor(colors: Colors, value: ColorValue): string {
  return value in colors ? colors[value as ColorToken] : value;
}

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 38 } as const;
export const radius = { control: 14, card: 18, sheet: 26, pill: 25, round: 999 } as const;

/** Each weight is its own family. Never add fontWeight to one of these. */
export const fonts = {
  display: "Playfair_500Medium",
  regular: "YsabeauOffice_400Regular",
  medium: "YsabeauOffice_500Medium",
  semibold: "YsabeauOffice_600SemiBold",
} as const;

export const fontAssets = {
  Playfair_500Medium,
  YsabeauOffice_400Regular,
  YsabeauOffice_500Medium,
  YsabeauOffice_600SemiBold,
};

/** From this font scale, side-by-side content stacks and the total moves out of the jewel. */
export const LARGE_TEXT = 1.5;

/** Wider than this, the page is centred and stops growing. */
export const MAX_WIDTH = 480;

/** Fast at first and then settling, for things that arrive. */
export const EASE_OUT = [0.2, 0.8, 0.2, 1] as const;
