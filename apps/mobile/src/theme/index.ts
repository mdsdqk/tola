import { Playfair_400Regular } from "@expo-google-fonts/playfair/400Regular";
import { YsabeauOffice_400Regular } from "@expo-google-fonts/ysabeau-office/400Regular";
import { YsabeauOffice_500Medium } from "@expo-google-fonts/ysabeau-office/500Medium";
import { YsabeauOffice_600SemiBold } from "@expo-google-fonts/ysabeau-office/600SemiBold";
import { useColorScheme } from "react-native";

// Mirrors docs/public/templates/tokens.json.
const light = {
  bg: "#fbfbfa",
  surface: "#ffffff",
  surface2: "#eef1ef",
  border: "#dcdfde",
  fieldBorder: "#957e4b",
  buttonBorder: "#2a4f53",
  frame: "#c9ad79",
  text: "#1d2a2c",
  textMuted: "#536062",
  accent: "#2a4f53",
  accentStrong: "#1f3e41",
  accentSoft: "#e4eeec",
  onAccent: "#ffffff",
  selected: "#2a4f53",
  jewelText: "#1d2a2c",
  jewelLabel: "#536062",
  positive: "#2c6b48",
  negative: "#9c3328",
  // The negative colour at 12%, for the ground of an error notice.
  negativeBg: "#9c33281f",
  warningBg: "#f7efdc",
  warningText: "#6b4e12",
  // Dims the screen behind a dialog.
  scrim: "#1d2a2c80",
};

export type ColorToken = keyof typeof light;
export type Colors = Record<ColorToken, string>;

const dark: Colors = {
  bg: "#0c0c0d",
  surface: "#141415",
  surface2: "#1f1e20",
  border: "#343236",
  fieldBorder: "#857349",
  buttonBorder: "#857349",
  frame: "#5a4d34",
  text: "#f4efe4",
  textMuted: "#aaa598",
  accent: "#efe5cf",
  accentStrong: "#f0d9a2",
  accentSoft: "#26211a",
  onAccent: "#1a1712",
  selected: "#d3b77c",
  jewelText: "#1d1913",
  jewelLabel: "#453e31",
  positive: "#a9cfae",
  negative: "#f09a8a",
  negativeBg: "#f09a8a1f",
  warningBg: "#26211a",
  warningText: "#f0d9a2",
  scrim: "#000000a6",
};

const members = {
  light: ["#2b6a72", "#b4694f", "#cfa950", "#6f8f86", "#3a4279", "#b9b2a6"],
  dark: ["#3f8d98", "#cd7f62", "#d8b45c", "#86aba0", "#5a66ae", "#cfc8ba"],
};

const purity: Record<string, string> = {
  "24K": "#e0bd5c",
  "22K": "#c9973f",
  "21K": "#bd8a42",
  "18K": "#a97748",
  "14K": "#8c5f45",
  "9K": "#6f4c3e",
};
const NO_PURITY = "#b9bfbd";

// How much of the selected colour each share position keeps. The rest is surface.
const SHARE_STEPS = [1, 0.81, 0.62, 0.48, 0.36, 0.26];

function mix(color: string, other: string, amount: number): string {
  const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
  return `#${[1, 3, 5]
    .map((at) =>
      Math.round(channel(color, at) * amount + channel(other, at) * (1 - amount))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export type ThemeMode = "light" | "dark";

export interface Theme {
  mode: ThemeMode;
  color: Colors;
  memberColor: (index: number) => string;
  purityColor: (karat: number | null) => string;
  shareColor: (position: number) => string;
}

function buildTheme(mode: ThemeMode, color: Colors): Theme {
  const shares = SHARE_STEPS.map((step) => mix(color.selected, color.surface, step));
  const list = members[mode];
  return {
    mode,
    color,
    memberColor: (index) => list[index % list.length] ?? color.selected,
    purityColor: (karat) => (karat === null ? NO_PURITY : (purity[`${karat}K`] ?? NO_PURITY)),
    shareColor: (position) => shares[Math.min(position, shares.length - 1)] ?? color.selected,
  };
}

const themes: Record<ThemeMode, Theme> = {
  light: buildTheme("light", light),
  dark: buildTheme("dark", dark),
};

export function useTheme(): Theme {
  return themes[useColorScheme() === "dark" ? "dark" : "light"];
}

/** A token name, or a colour already taken from the theme (a member or share colour). */
export type ColorValue = ColorToken | (string & {});

export function resolveColor(colors: Colors, value: ColorValue): string {
  return value in colors ? colors[value as ColorToken] : value;
}

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 7: 48 } as const;
export const radius = { sm: 8, md: 10, lg: 16, pill: 999 } as const;
export const fontSize = { xs: 14, sm: 15, md: 17, lg: 22, xl: 28, display: 46 } as const;

/** Each weight is its own family. Never add fontWeight to one of these. */
export const fonts = {
  display: "Playfair_400Regular",
  regular: "YsabeauOffice_400Regular",
  medium: "YsabeauOffice_500Medium",
  semibold: "YsabeauOffice_600SemiBold",
} as const;

export const fontAssets = {
  Playfair_400Regular,
  YsabeauOffice_400Regular,
  YsabeauOffice_500Medium,
  YsabeauOffice_600SemiBold,
};

/** From this font scale, side-by-side content stacks. */
export const LARGE_TEXT = 1.5;
