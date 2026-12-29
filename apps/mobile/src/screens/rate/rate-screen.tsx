import { formatInstant, formatRupees, formatShortDate, indiaDate } from "@tola/core";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import { useLatestRate, useRateHistory } from "@/data";
import { space } from "@/theme";
import { EmptyState, Notice, Row, Rows, Screen, Section, SHEET_EDGES, SheetHeader, Txt } from "@/ui";

import { RateTable } from "./rate-table";
import { useRateRefresh } from "./use-rate-refresh";

const DAYS = 30;

function close() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}

export function RateScreen() {
  const rate = useLatestRate();
  const history = useRateHistory(DAYS);
  const { refreshing, message, refresh } = useRateRefresh(rate ?? null);

  if (rate === undefined || history === undefined) return <Screen edges={SHEET_EDGES}>{null}</Screen>;

  return (
    <Screen edges={SHEET_EDGES} header={<SheetHeader title="Gold rate" onClose={close} />}>
      {rate === null ? (
        <View style={styles.body}>
          <EmptyState
            title="Tola needs the internet once to get the rate"
            action={{ title: refreshing ? "Trying…" : "Try again", onPress: refresh }}
          />
          {message ? <Notice tone="warning" title={message} /> : null}
        </View>
      ) : (
        <View style={styles.body}>
          <View>
            <Txt variant="display">{formatRupees(rate.pricePaisePerGram)}</Txt>
            <Txt color="textMuted" style={styles.asOf}>
              Per gram of 24K. {formatInstant(rate.asOf)}
            </Txt>
            <RateTable pricePaisePerGram={rate.pricePaisePerGram} />
            <Txt color="textMuted" style={styles.source}>
              Based on the world gold price with import duty, before GST. Jewellers set their own rates, so a quote
              can differ.
            </Txt>
          </View>
          {history.length > 1 ? (
            <Section title={`Last ${DAYS} days`}>
              <Rows>
                {history.map((day) => (
                  <Row
                    key={day.id}
                    label={formatShortDate(indiaDate(day.asOf))}
                    value={formatRupees(day.pricePaisePerGram)}
                  />
                ))}
              </Rows>
            </Section>
          ) : null}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[5] },
  asOf: { marginBottom: space[4] },
  source: { marginTop: space[3] },
});
