import { formatRupees, formatShortDate, indiaDate } from "@tola/core";
import { StyleSheet, View } from "react-native";

import type { Household, StoredRate } from "@/data";
import { fonts, space } from "@/theme";
import { PriceLine, Sheet, Txt } from "@/ui";

import { RateTable } from "./rate-table";

export type RateSheetProps = {
  rate: StoredRate;
  household: Pick<Household, "rateIsToday" | "rateChangePaise" | "recentPrices">;
  onClose: () => void;
};

export function RateSheet({ rate, household, onClose }: RateSheetProps) {
  const { rateIsToday, rateChangePaise, recentPrices } = household;
  const change = rateChangePaise ?? 0;
  return (
    <Sheet
      title={rateIsToday ? "Gold rate today" : `Gold rate on ${formatShortDate(indiaDate(rate.asOf))}`}
      onClose={onClose}
    >
      <Txt variant="big">{formatRupees(rate.pricePaisePerGram)}</Txt>
      <Txt color="textMuted">
        a gram of 24K
        {change === 0 ? null : (
          <Txt color={change < 0 ? "negative" : "positive"} style={styles.change}>
            {`  ${change < 0 ? "Down" : "Up"} ${formatRupees(Math.abs(change))} since yesterday`}
          </Txt>
        )}
      </Txt>
      {recentPrices.length > 0 ? (
        <View style={styles.line}>
          <PriceLine values={recentPrices.map((day) => day.pricePaisePerGram)} height={106} color="goldMark" strokeWidth={2.6} />
          <Txt variant="small" color="textMuted">
            {rateIsToday && recentPrices.length === 30 ? "Last 30 days" : `Since ${formatShortDate(recentPrices[0]?.date ?? "")}`}
          </Txt>
        </View>
      ) : null}
      <RateTable pricePaisePerGram={rate.pricePaisePerGram} />
      <Txt variant="small" color="textMuted" style={styles.source}>
        Based on the world gold price with import duty, before GST. Jewellers set their own rates, so a quote can differ.
      </Txt>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  change: { fontFamily: fonts.semibold },
  line: { gap: space[2], marginTop: space[4] },
  source: { marginTop: space[3] },
});
