import { type Fineness, formatRupees, karatLabel, rateForFineness } from "@tola/core";
import { StyleSheet, useWindowDimensions, View } from "react-native";

import { LARGE_TEXT, space, useTheme } from "@/theme";
import { Txt } from "@/ui";

const PURITIES: Fineness[] = [999, 916, 750, 585];

export function RateTable({ pricePaisePerGram }: { pricePaisePerGram: number }) {
  const { color } = useTheme();
  const stack = useWindowDimensions().fontScale >= LARGE_TEXT;
  const rule = { borderBottomColor: color.border };

  return (
    <View style={[styles.table, { borderTopColor: color.frame }]}>
      {stack ? null : (
        // Each row's label says which figure is which, so the headings aren't read.
        <View
          style={[styles.row, styles.head, rule]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Txt variant="small" color="textMuted" style={styles.cell}>
            Purity
          </Txt>
          <Txt variant="small" color="textMuted" style={[styles.cell, styles.right]}>
            1 gram
          </Txt>
          <Txt variant="small" color="textMuted" style={[styles.cell, styles.right]}>
            10 grams
          </Txt>
        </View>
      )}
      {PURITIES.map((fineness) => {
        const karat = karatLabel(fineness);
        const one = formatRupees(rateForFineness(pricePaisePerGram, fineness));
        const ten = formatRupees(rateForFineness(pricePaisePerGram, fineness, 10));
        return (
          <View
            key={fineness}
            accessible
            accessibilityLabel={`${karat}, ${fineness}. 1 gram ${one}. 10 grams ${ten}.`}
            style={[styles.row, stack && styles.stacked, rule]}
          >
            <Txt style={!stack && styles.cell}>
              {karat} <Txt color="textMuted">{fineness}</Txt>
            </Txt>
            <Txt tabular style={!stack && [styles.cell, styles.right]}>
              {stack ? `1 gram ${one}` : one}
            </Txt>
            <Txt tabular style={!stack && [styles.cell, styles.right]}>
              {stack ? `10 grams ${ten}` : ten}
            </Txt>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  table: { borderTopWidth: 1 },
  row: { flexDirection: "row", gap: space[2], paddingVertical: space[3], borderBottomWidth: 1 },
  head: { paddingVertical: space[2] },
  stacked: { flexDirection: "column", gap: space[1] },
  cell: { flex: 1 },
  right: { textAlign: "right" },
});
