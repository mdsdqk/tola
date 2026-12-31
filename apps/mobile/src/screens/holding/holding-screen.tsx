import {
  formatDate,
  formatExactRupees,
  formatGain,
  formatRupees,
  formatWeight,
  indiaDate,
  karatLabel,
  whereMoneyWent,
} from "@tola/core";
import { useRef, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { deleteHolding, type PieceDetail, restoreHolding, usePiece } from "@/data";
import { feel } from "@/lib/feel";
import { setLanded } from "@/lib/landing";
import { close, open } from "@/lib/navigate";
import { isolate, showToast } from "@/lib/toast";
import { space, useTheme } from "@/theme";
import {
  BodySheet,
  Button,
  CountUp,
  DashedLine,
  EmptyState,
  formOf,
  RateNotice,
  Screen,
  Section,
  Stats,
  StatusStrip,
  Tint,
  Txt,
  useStatusStrip,
} from "@/ui";

import { ExplainSheet } from "../explain/explain-sheet";
import type { Topic } from "../explain/explain-text";
import { useRateRefresh } from "../rate/use-rate-refresh";
import { HeroPicture } from "./hero-picture";
import { detailRows, pieceStats } from "./holding-text";
import { MoneyWent } from "./money-went";

const leave = () => close("/holdings");

async function undoDelete(id: string) {
  setLanded(id);
  const back = await restoreHolding(id).catch(() => false);
  if (!back) showToast("Couldn't bring it back");
}

export function HoldingScreen({ id }: { id: string }) {
  const piece = usePiece(id);
  /** What was there when "Delete" was tapped, shown while the screen closes. */
  const [deleted, setDeleted] = useState<PieceDetail | null>(null);
  const lock = useRef(false);
  const { color } = useTheme();
  const shown = deleted ?? piece;

  if (shown === undefined) return <View style={[styles.fill, { backgroundColor: color.bg }]} />;
  if (shown === null) {
    return (
      <Screen>
        <EmptyState title="This piece isn't here any more." action={{ title: "Back to holdings", onPress: leave }} />
      </Screen>
    );
  }

  async function remove(current: PieceDetail) {
    if (lock.current) return;
    lock.current = true;
    setDeleted(current);
    try {
      await deleteHolding(id);
      feel.done();
      leave();
      showToast(`${isolate(current.holding.name)} deleted`, { undo: () => void undoDelete(id) });
    } catch {
      lock.current = false;
      setDeleted(null);
      Alert.alert("Couldn't delete. Try again.");
    }
  }

  return <Page piece={shown} onDelete={() => void remove(shown)} />;
}

function Page({ piece, onDelete }: { piece: PieceDetail; onDelete: () => void }) {
  const { color, memberTint } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const strip = useStatusStrip();
  const [topic, setTopic] = useState<Topic | null>(null);
  const { refreshing, refresh } = useRateRefresh(piece.rate);

  const { holding, member, valuation, rate, history } = piece;
  const { id, kind, name, netWeightMg, fineness, soldOn, salePricePaise } = holding;
  const { marketValuePaise, buybackValuePaise, realizedGainPaise } = valuation;
  const sold = holding.status === "sold";
  const worthPaise = sold ? salePricePaise : marketValuePaise;
  const waiting = !sold && worthPaise === null;

  const stats = sold || waiting ? [] : pieceStats(piece, setTopic);
  const bill = sold || !rate ? null : whereMoneyWent(holding, rate, history);
  // Nothing to say when the jeweller would take nothing off.
  const offer = !sold && buybackValuePaise !== null && buybackValuePaise !== marketValuePaise ? buybackValuePaise : null;

  const facts = [
    netWeightMg !== null && !waiting ? formatWeight(netWeightMg) : "",
    fineness === null ? "" : karatLabel(fineness),
  ].filter((fact) => fact !== "");

  return (
    <View style={[styles.fill, { backgroundColor: color.bg }]}>
      <ScrollView onScroll={strip.onScroll} scrollEventThrottle={32} contentContainerStyle={{ paddingBottom: bottom + space[5] }}>
        <View style={[styles.top, { paddingTop: top + space[1] }]}>
          <Tint from={memberTint(member.index)} />
          <View style={styles.bar}>
            <Button title="Back" icon="back" variant="ghost" flush="left" onPress={leave} />
            <Button
              title="Edit"
              variant="ghost"
              flush="right"
              onPress={() => open({ pathname: "/holdings/[id]/edit", params: { id } })}
            />
          </View>
          <HeroPicture id={id} form={formOf(holding)} owner={member.index} />
          <Txt variant="scope" color="textMuted" accessibilityRole="header" style={styles.centre}>
            {name}
          </Txt>
          {worthPaise !== null ? (
            <CountUp variant="big" value={worthPaise} format={sold ? formatExactRupees : formatRupees} />
          ) : netWeightMg !== null ? (
            <Txt variant="big">{formatWeight(netWeightMg)}</Txt>
          ) : null}
          <Txt variant="strong">{facts.length > 0 ? facts.join(" · ") : member.name}</Txt>
          {sold && soldOn !== null ? <Txt color="textMuted">{`Sold on ${formatDate(soldOn)}`}</Txt> : null}
          {kind === "manual" && !sold ? (
            <Txt variant="small" color="textMuted">{`Entered on ${formatDate(indiaDate(holding.updatedAt))}`}</Txt>
          ) : null}
        </View>

        <BodySheet>
          <View style={styles.sections}>
            <View>
              {waiting ? (
                <RateNotice
                  title="No gold price yet"
                  body="Tola needs the internet once to get it. Your gold is saved."
                  busy={refreshing}
                  onRetry={refresh}
                />
              ) : sold ? (
                realizedGainPaise === null ? null : (
                  <Stats
                    items={[
                      { label: "Originally paid", value: formatExactRupees(holding.purchasePricePaise ?? 0) },
                      {
                        label: realizedGainPaise < 0 ? "You lost" : "You made",
                        value: formatGain(realizedGainPaise),
                        color: realizedGainPaise < 0 ? "negative" : "positive",
                      },
                    ]}
                  />
                )
              ) : stats.length > 0 ? (
                <Stats items={stats} />
              ) : (
                <Txt color="textMuted" style={styles.centre}>
                  {kind === "manual"
                    ? "Add what you paid to see how it has grown"
                    : holding.acquiredOn === null
                      ? "Add when you got it to see how it has grown. The year is enough."
                      : "We don't have a gold price from then, so there's nothing to compare with."}
                </Txt>
              )}
            </View>

            {bill ? (
              <MoneyWent
                bill={bill}
                paidPaise={holding.purchasePricePaise ?? 0}
                onExplain={() =>
                  setTopic({
                    kind: "bill",
                    acquiredOn: holding.acquiredOn ?? "",
                    paidPaise: holding.purchasePricePaise ?? 0,
                    goldPaise: bill.goldPaise,
                    chargesPaise: bill.chargesPaise,
                  })
                }
              />
            ) : null}

            <Section title="Details">
              {detailRows(holding, member.name).map(({ label, value }) => (
                <View key={label}>
                  <View accessible style={styles.detail}>
                    <Txt variant="small" color="textMuted">
                      {label}
                    </Txt>
                    <Txt selectable style={styles.value}>
                      {value}
                    </Txt>
                  </View>
                  <DashedLine />
                </View>
              ))}
              {offer === null ? null : (
                <Txt variant="small" color="textMuted" style={styles.offer}>
                  {`A jeweller might pay about ${formatRupees(offer)} for it today.`}
                </Txt>
              )}
            </Section>

            <View style={styles.actions}>
              {sold ? null : (
                <Button
                  title="Record sale"
                  onPress={() => open({ pathname: "/holdings/[id]/sale", params: { id } })}
                />
              )}
              <Button title="Delete" variant="ghostDanger" flush={sold ? "left" : undefined} onPress={onDelete} />
            </View>
          </View>
        </BodySheet>
      </ScrollView>
      <StatusStrip shown={strip.under} />
      {topic ? <ExplainSheet topic={topic} onClose={() => setTopic(null)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  top: { alignItems: "center", paddingHorizontal: space[4], paddingBottom: 54 },
  bar: { alignSelf: "stretch", flexDirection: "row", justifyContent: "space-between" },
  centre: { textAlign: "center" },
  sections: { gap: space[6] },
  detail: {
    minHeight: 46,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: space[4],
    paddingVertical: 10,
  },
  value: { flexShrink: 1, textAlign: "right", marginLeft: "auto" },
  offer: { marginTop: 18 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
