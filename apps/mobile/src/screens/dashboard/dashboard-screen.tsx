import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { StyleSheet, View } from "react-native";

import { useDashboard } from "@/data";
import { open } from "@/lib/navigate";
import { space } from "@/theme";
import { Button, Screen, Txt } from "@/ui";

import { useRateRefresh } from "../rate/use-rate-refresh";
import { Allocation } from "./allocation";
import { BreakdownSection } from "./breakdown-section";
import { Totals } from "./totals";
import { useNow } from "./use-now";

// The tab bar covers the bottom.
const EDGES = ["top", "right", "left"] as const;

export function DashboardScreen() {
  const dashboard = useDashboard();
  const now = useNow();
  const { refreshing, message, refresh, clear } = useRateRefresh(dashboard?.rate ?? null);

  // The message goes when the screen loses focus.
  useFocusEffect(useCallback(() => clear, [clear]));

  if (!dashboard) return <Screen edges={EDGES}>{null}</Screen>;

  const { totals } = dashboard.summary;
  const empty = totals.holdingsCount === 0;

  return (
    <Screen edges={EDGES} onRefresh={refresh} refreshing={refreshing}>
      <View style={styles.body}>
        <View style={styles.head}>
          <Txt variant="title" accessibilityRole="header" style={styles.brand}>
            Tola
          </Txt>
          {empty ? null : <Button title="Add holding" icon="plus" onPress={() => open("/holdings/new")} />}
        </View>
        <Totals dashboard={dashboard} now={now} message={message} onRetry={refresh} />
        {!empty && totals.unvaluedCount === 0 ? (
          <>
            <Allocation dashboard={dashboard} />
            <BreakdownSection dashboard={dashboard} />
          </>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[5] },
  head: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: space[3] },
  brand: { fontSize: 32, lineHeight: 40 },
});
