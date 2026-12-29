import { formatGain, formatRupees } from "@tola/core";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import type { Dashboard } from "@/data";
import { plural } from "@/lib/plural";
import { space } from "@/theme";
import { Button, Row, Rows, Section, Txt } from "@/ui";

import { breakdown, deductionsNote } from "./breakdown";

export function BreakdownSection({ dashboard }: { dashboard: Dashboard }) {
  const { summary, deductions, noCostCount } = dashboard;
  const { totals } = summary;
  const { goldValuePaise, manualValuePaise, deductionsPaise } = breakdown(summary);
  const hasManual = summary.byKind.some((group) => group.kind === "manual");
  const hasCost = noCostCount < totals.holdingsCount;
  const gain = totals.unrealizedGainPaise;

  return (
    <Section title="Breakdown">
      <Rows>
        <Row label="Gold value" value={formatRupees(goldValuePaise)} />
        {hasManual ? <Row label="Manual holdings" value={formatRupees(manualValuePaise)} /> : null}
        <Row total label="Market value" value={formatRupees(totals.marketValuePaise)} />
        {deductionsPaise !== 0 ? (
          <Row
            label="Estimated deductions"
            note={
              <View>
                <Txt variant="small" color="textMuted">
                  {deductionsNote(summary, deductions)}
                </Txt>
                <View style={styles.change}>
                  <Button title="Change" variant="ghost" onPress={() => router.navigate("/settings")} />
                </View>
              </View>
            }
            value={formatRupees(-deductionsPaise)}
          />
        ) : null}
        <Row total label="Buyback value" value={formatRupees(totals.buybackValuePaise)} />
      </Rows>
      <View style={styles.cost}>
        <Rows topRule={false}>
          {hasCost ? (
            <Row
              label="Cost"
              note={
                noCostCount > 0
                  ? `${plural(noCostCount, "holding")} ${noCostCount === 1 ? "has" : "have"} no cost`
                  : undefined
              }
              value={formatRupees(totals.costBasisPaise)}
            />
          ) : null}
          <Row
            total
            label="Unrealised gain"
            value={hasCost ? formatGain(gain) : "No cost recorded"}
            valueColor={hasCost && gain !== 0 ? (gain > 0 ? "positive" : "negative") : "text"}
          />
        </Rows>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  // Lines the button's words up with the note above it.
  change: { alignItems: "flex-start", marginLeft: -space[4] },
  cost: { marginTop: space[4] },
});
