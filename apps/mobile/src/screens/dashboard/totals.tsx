import { formatGain, formatRupees, formatWeight, isRateStale, rateAge } from "@tola/core";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import type { Dashboard } from "@/data";
import { space } from "@/theme";
import { Button, Jewel, Notice, Pair, type PairItem, Row, Txt } from "@/ui";

// ₹1 crore. From here up the main figure is set smaller.
const CRORE_PAISE = 100_00_00_000;

function gainItem({ summary, noCostCount }: Dashboard): PairItem {
  const label = "Unrealised gain";
  const { holdingsCount, unrealizedGainPaise } = summary.totals;
  if (noCostCount === holdingsCount) return { label, value: "No cost recorded" };
  return {
    label,
    value: formatGain(unrealizedGainPaise),
    color: unrealizedGainPaise > 0 ? "positive" : unrealizedGainPaise < 0 ? "negative" : "text",
  };
}

type TotalsProps = {
  dashboard: Dashboard;
  now: string;
  message: string | null;
  onRetry: () => void;
};

export function Totals({ dashboard, now, message, onRetry }: TotalsProps) {
  const { summary, rate } = dashboard;
  const { totals } = summary;
  const empty = totals.holdingsCount === 0;
  const valued = totals.unvaluedCount === 0;
  const retry = { title: "Try again", onPress: onRetry };

  return (
    <View>
      <Jewel art={empty ? "empty" : "household"}>
        {empty ? (
          <Txt variant="figureLarge" color="jewelText" accessibilityRole="header" style={styles.centre}>
            No holdings yet
          </Txt>
        ) : (
          <View accessible style={styles.figures}>
            <Txt color="jewelLabel">{valued ? "Market value" : "Pure gold"}</Txt>
            <Txt
              variant={valued && totals.marketValuePaise >= CRORE_PAISE ? "displaySmall" : "display"}
              color="jewelText"
            >
              {valued ? formatRupees(totals.marketValuePaise) : formatWeight(totals.pureGoldMg)}
            </Txt>
            <Txt color="jewelLabel" style={styles.centre}>
              {valued ? `${formatWeight(totals.pureGoldMg)} pure gold` : "Value not available yet"}
            </Txt>
          </View>
        )}
      </Jewel>

      {empty ? (
        <View style={styles.add}>
          <Button title="Add holding" variant="primary" onPress={() => router.push("/holdings/new")} />
        </View>
      ) : valued ? (
        <Pair items={[{ label: "Buyback value", value: formatRupees(totals.buybackValuePaise) }, gainItem(dashboard)]} />
      ) : null}

      {rate === null ? (
        // With nothing that needs a rate, a missing one isn't worth a warning.
        valued ? null : (
          <View style={styles.notice}>
            <Notice tone="warning" title="24K rate" body="Not available offline" action={retry} />
          </View>
        )
      ) : isRateStale(rate.asOf, now) ? (
        <View style={styles.notice}>
          <Notice
            tone="warning"
            title={`24K rate, ${rateAge(rate.asOf, now)}`}
            body={`${formatRupees(rate.pricePaisePerGram)} per gram`}
            action={retry}
          />
        </View>
      ) : (
        <Row
          total
          label={
            <View>
              <Txt variant="small" color="textMuted">
                24K rate, {rateAge(rate.asOf, now)}
              </Txt>
              <Txt>{formatRupees(rate.pricePaisePerGram)} per gram</Txt>
            </View>
          }
          onPress={() => router.push("/rate")}
        />
      )}

      {message ? (
        <View style={styles.notice}>
          <Notice tone="warning" title={message} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  figures: { alignItems: "center" },
  centre: { textAlign: "center" },
  add: { marginTop: space[2], marginBottom: space[4] },
  notice: { marginTop: space[2] },
});
