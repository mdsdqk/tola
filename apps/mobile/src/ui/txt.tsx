import { useContext } from "react";
import { StyleSheet, Text, type TextProps } from "react-native";

import { type ColorToken, fonts, useTheme } from "../theme";
import { BelowJewel } from "./jewel-context";

export type TxtVariant =
  | "display"
  | "displaySmall"
  | "title"
  | "heading"
  | "figure"
  | "figureLarge"
  | "body"
  | "strong"
  | "small"
  | "caption";

export type TxtProps = TextProps & {
  variant?: TxtVariant;
  color?: ColorToken;
  tabular?: boolean;
};

export function Txt({ variant = "body", color = "text", tabular, style, ...rest }: TxtProps) {
  const theme = useTheme();
  const below = useContext(BelowJewel);
  const token = below && color === "jewelText" ? "text" : below && color === "jewelLabel" ? "textMuted" : color;
  const serif = styles[variant].fontFamily === fonts.display;
  // A main figure must not break in the middle of a number.
  const fit = variant === "display" || variant === "displaySmall";

  return (
    <Text
      numberOfLines={fit ? 1 : undefined}
      adjustsFontSizeToFit={fit}
      {...rest}
      style={[
        styles[variant],
        { color: theme.color[token] },
        tabular ? styles.tabular : serif ? styles.lining : null,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  display: { fontFamily: fonts.display, fontSize: 46, lineHeight: 53 },
  displaySmall: { fontFamily: fonts.display, fontSize: 36, lineHeight: 41 },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 35 },
  heading: { fontFamily: fonts.display, fontSize: 26, lineHeight: 33 },
  figure: { fontFamily: fonts.display, fontSize: 23, lineHeight: 30 },
  figureLarge: { fontFamily: fonts.display, fontSize: 30, lineHeight: 38 },
  body: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 26 },
  strong: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 26 },
  small: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  lining: { fontVariant: ["lining-nums"] },
  tabular: { fontVariant: ["tabular-nums", "lining-nums"] },
});
