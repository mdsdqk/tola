import { Image } from "expo-image";
import type { ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";

import { LARGE_TEXT, space, useTheme } from "../theme";
import { BelowJewel } from "./jewel-context";

const PICTURES = {
  household: {
    light: require("../../assets/jewels/household-light.webp"),
    dark: require("../../assets/jewels/household-dark.webp"),
  },
  empty: {
    light: require("../../assets/jewels/empty-light.webp"),
    dark: require("../../assets/jewels/empty-dark.webp"),
  },
};

export type JewelProps = {
  art: keyof typeof PICTURES;
  children?: ReactNode;
};

export function Jewel({ art, children }: JewelProps) {
  const { mode } = useTheme();
  const { fontScale } = useWindowDimensions();
  const below = fontScale >= LARGE_TEXT;

  const picture = (
    <Image
      source={PICTURES[art][mode]}
      style={styles.picture}
      contentFit="contain"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );

  return (
    <BelowJewel.Provider value={below}>
      <View style={below ? styles.stacked : null}>
        <View style={[styles.jewel, below && styles.small]}>
          {picture}
          {below ? null : <View style={styles.centre}>{children}</View>}
        </View>
        {below ? <View style={styles.under}>{children}</View> : null}
      </View>
    </BelowJewel.Provider>
  );
}

// The jewel is 83.5% of its picture, so the picture overhangs each side by (1 / 0.835 - 1) / 2.
const OVERHANG = "-9.88%";

const styles = StyleSheet.create({
  stacked: { gap: space[4] },
  jewel: { width: "100%", maxWidth: 420, aspectRatio: 1, alignSelf: "center" },
  small: { width: "60%" },
  picture: { position: "absolute", top: OVERHANG, right: OVERHANG, bottom: OVERHANG, left: OVERHANG },
  centre: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: "17%",
    paddingBottom: "3%",
  },
  under: { alignItems: "center", marginBottom: space[4] },
});
