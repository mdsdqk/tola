import { StyleSheet, Text, type TextProps } from "react-native";

import { type ColorValue, fonts, resolveColor, useTheme } from "../theme";

export type TxtVariant =
  | "big"
  | "title"
  | "heading"
  | "figure"
  | "stat"
  | "body"
  | "strong"
  | "small"
  | "label"
  | "scope";

export type TxtProps = TextProps & {
  variant?: TxtVariant;
  color?: ColorValue;
};

export function Txt({ variant = "body", color = "text", style, ...rest }: TxtProps) {
  const theme = useTheme();
  // A main figure must not break in the middle of a number.
  const fit = variant === "big";
  return (
    <Text
      numberOfLines={fit ? 1 : undefined}
      adjustsFontSizeToFit={fit}
      {...rest}
      style={[styles.figures, styles[variant], { color: resolveColor(theme.color, color) }, style]}
    />
  );
}

const styles = StyleSheet.create({
  figures: { fontVariant: ["tabular-nums", "lining-nums"] },
  big: { fontFamily: fonts.display, fontSize: 52, lineHeight: 60, letterSpacing: -0.6 },
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 39 },
  heading: { fontFamily: fonts.display, fontSize: 25, lineHeight: 31 },
  figure: { fontFamily: fonts.display, fontSize: 21, lineHeight: 27 },
  stat: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 25 },
  body: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 24 },
  strong: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24 },
  small: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 19 },
  scope: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 1.8,
    textTransform: "uppercase",
  },
});
