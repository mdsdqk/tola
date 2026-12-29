import { memo } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import type { HoldingRow } from "@/data";
import { space, useTheme, LARGE_TEXT } from "@/theme";
import { Badge, formOf, HoldingJewel, Txt } from "@/ui";

import { holdingRowText } from "./row-text";

export type HoldingListRowProps = {
  row: HoldingRow;
  onPress: (id: string) => void;
};

export const HoldingListRow = memo(function HoldingListRow({ row, onPress }: HoldingListRowProps) {
  const { color } = useTheme();
  const stack = useWindowDimensions().fontScale >= LARGE_TEXT;
  const text = holdingRowText(row);
  const belowColor = text.belowTone === "gain" ? "positive" : text.belowTone === "loss" ? "negative" : "textMuted";

  return (
    <Pressable
      onPress={() => onPress(row.holding.id)}
      accessibilityRole="button"
      accessibilityLabel={text.accessibilityLabel}
      style={({ pressed }) => [
        styles.row,
        stack && styles.stacked,
        { borderBottomColor: color.border, backgroundColor: pressed ? color.surface2 : "transparent" },
      ]}
    >
      <HoldingJewel form={formOf(row.holding)} size={60} />
      <View style={styles.lead}>
        <View style={styles.nameLine}>
          <Txt variant="strong" style={styles.name}>
            {text.name}
          </Txt>
          {text.sold ? <Badge text="Sold" tone="sold" /> : null}
        </View>
        <Txt variant="small" color="textMuted">
          {text.meta}
        </Txt>
      </View>
      <View style={[styles.trail, stack && styles.trailStacked]}>
        {text.value ? (
          <Txt variant="figure" tabular>
            {text.value}
          </Txt>
        ) : null}
        {text.below ? (
          <Txt variant="small" color={belowColor} tabular>
            {text.below}
          </Txt>
        ) : null}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    minHeight: 80,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderBottomWidth: 1,
  },
  stacked: { flexWrap: "wrap", paddingVertical: space[2] },
  lead: { flex: 1, minWidth: 0 },
  nameLine: { flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap" },
  name: { flexShrink: 1 },
  trail: { alignItems: "flex-end" },
  trailStacked: { alignItems: "flex-start", width: "100%" },
});
