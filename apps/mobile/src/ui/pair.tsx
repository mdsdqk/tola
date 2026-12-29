import { StyleSheet, useWindowDimensions, View } from "react-native";

import { type ColorToken, LARGE_TEXT, space, useTheme } from "../theme";
import { Txt } from "./txt";

export type PairItem = {
  label: string;
  value: string;
  color?: ColorToken;
};

export type PairProps = {
  items: PairItem[];
};

export function Pair({ items }: PairProps) {
  const { color } = useTheme();
  const stack = useWindowDimensions().fontScale >= LARGE_TEXT;

  return (
    <View style={[styles.pair, !stack && styles.across, { borderColor: color.frame }]}>
      {items.map((item, index) => (
        <View
          key={item.label}
          accessible
          style={[
            styles.cell,
            !stack && styles.half,
            index > 0 && [stack ? styles.below : styles.beside, { borderColor: color.frame }],
          ]}
        >
          <Txt variant="small" color="textMuted">
            {item.label}
          </Txt>
          <Txt color={item.color} tabular style={styles.value}>
            {item.value}
          </Txt>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pair: { borderTopWidth: 1, borderBottomWidth: 1 },
  across: { flexDirection: "row" },
  cell: { paddingVertical: space[3] },
  half: { flex: 1 },
  beside: { borderLeftWidth: 1, paddingLeft: space[4] },
  below: { borderTopWidth: 1 },
  value: { fontSize: 21, lineHeight: 28 },
});
