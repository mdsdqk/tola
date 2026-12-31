import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import { fonts, LARGE_TEXT, radius, space } from "../theme";
import { Icon } from "./icon";
import { PriceLine } from "./price-line";
import { Tint } from "./tint";
import { Txt } from "./txt";

export type RateRowProps = {
  label: string;
  price: string;
  /** Oldest first. Empty leaves the line out. */
  recent: number[];
  onPress: () => void;
};

export function RateRow({ label, price, recent, onPress }: RateRowProps) {
  // The price needs the whole width then.
  const roomy = useWindowDimensions().fontScale < LARGE_TEXT;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${price} a gram`}
      accessibilityHint="Shows the last 30 days and other purities"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Tint from="rateGold" to="rateGoldPale" across />
      <View style={styles.text}>
        <Txt variant="small" color="rateText">
          {label}
        </Txt>
        <Txt variant="heading">
          {price}
          <Txt variant="small" color="rateText" style={styles.unit}>
            {" a gram"}
          </Txt>
        </Txt>
      </View>
      {roomy && recent.length > 1 ? (
        <View style={styles.line}>
          <PriceLine values={recent} height={36} color="rateLine" />
        </View>
      ) : null}
      <Icon name="next" color="rateText" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    paddingLeft: space[4],
    paddingRight: space[3],
    borderRadius: radius.card,
    overflow: "hidden",
  },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 130 },
  unit: { fontFamily: fonts.regular },
  line: { width: 92 },
  pressed: { opacity: 0.8 },
});
