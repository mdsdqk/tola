import { formatDate, formatExactRupees, formatGain, formatRupees, formatWeight, indiaDate, KIND_LABEL } from "@tola/core";
import { router, Stack } from "expo-router";
import { useRef, useState } from "react";
import { Alert, StyleSheet, useWindowDimensions, View } from "react-native";

import { deleteHolding, type Deductions, type HoldingRow, useDeductions, useHolding } from "@/data";
import { space } from "@/theme";
import {
  Badge,
  Button,
  EmptyState,
  formOf,
  HoldingJewel,
  Pair,
  type PairItem,
  Row,
  Rows,
  Screen,
  Section,
  Txt,
} from "@/ui";

import { buybackLabel, detailRows, gainTone, isCrore } from "./holding-text";

/** The native header covers the top. */
const EDGES = ["right", "bottom", "left"] as const;
const JEWEL = 260;

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace("/holdings");
}

export function HoldingScreen({ id }: { id: string }) {
  const row = useHolding(id);
  const deductions = useDeductions();
  /** What was there when "Delete" was confirmed, shown while the screen closes. */
  const [deleted, setDeleted] = useState<HoldingRow | null>(null);
  const lock = useRef(false);
  const deleting = deleted !== null;
  const shown = deleted ?? row;

  if (shown === undefined || deductions === undefined) return <Screen edges={EDGES}>{null}</Screen>;

  if (shown === null) {
    return (
      <Screen edges={EDGES}>
        <Stack.Screen options={{ headerRight: undefined }} />
        <EmptyState title="This holding isn't here any more." action={{ title: "Back to holdings", onPress: leave }} />
      </Screen>
    );
  }

  function confirmDelete(current: HoldingRow) {
    Alert.alert(`Delete ${current.holding.name}?`, "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => void remove(current) },
    ]);
  }

  async function remove(current: HoldingRow) {
    if (lock.current) return;
    lock.current = true;
    setDeleted(current);
    try {
      await deleteHolding(id);
      leave();
    } catch {
      lock.current = false;
      setDeleted(null);
      Alert.alert("Couldn't delete. Try again.");
    }
  }

  return (
    <Screen edges={EDGES}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Button
              title="Edit"
              variant="ghost"
              onPress={() => router.push({ pathname: "/holdings/[id]/edit", params: { id } })}
            />
          ),
        }}
      />
      <Details
        row={shown}
        deductions={deductions}
        onSale={() => router.push({ pathname: "/holdings/[id]/sale", params: { id } })}
        onDelete={() => confirmDelete(shown)}
        deleting={deleting}
      />
    </Screen>
  );
}

type DetailsProps = {
  row: HoldingRow;
  deductions: Deductions;
  deleting: boolean;
  onSale: () => void;
  onDelete: () => void;
};

function Details({ row: { holding, member, valuation }, deductions, deleting, onSale, onDelete }: DetailsProps) {
  const { width } = useWindowDimensions();
  const { kind, status, purchasePricePaise, soldOn, salePricePaise } = holding;
  const { marketValuePaise, buybackValuePaise, pureGoldMg, gainPaise, sunkChargesPaise, realizedGainPaise } = valuation;
  const sold = status === "sold";

  const pair: PairItem[] = [];
  if (!sold && buybackValuePaise !== null) {
    pair.push({
      label: kind === "manual" ? "Buyback value" : buybackLabel(deductions[kind]),
      value: formatRupees(buybackValuePaise),
    });
  }
  if (gainPaise !== null) {
    pair.push({ label: "Unrealised gain", value: formatGain(gainPaise), color: gainTone(gainPaise) });
  }

  return (
    <View style={styles.stack}>
      <View style={styles.hero}>
        <HoldingJewel form={formOf(holding)} size={Math.min(JEWEL, width - space[4] * 2)} />
        <Txt variant="title" accessibilityRole="header" style={styles.centre}>
          {holding.name}
        </Txt>
        <Txt color="textMuted" style={styles.centre}>
          {`${member.name} · ${KIND_LABEL[kind]}`}
        </Txt>
        {sold ? (
          <View style={styles.badge}>
            <Badge text="Sold" tone="sold" />
          </View>
        ) : null}

        {sold ? (
          salePricePaise !== null ? (
            <View accessible style={styles.figure}>
              <Txt variant="small" color="textMuted">
                Sale price
              </Txt>
              <Txt variant={isCrore(salePricePaise) ? "displaySmall" : "display"}>{formatRupees(salePricePaise)}</Txt>
            </View>
          ) : null
        ) : marketValuePaise !== null ? (
          <View accessible style={styles.figure}>
            <Txt variant="small" color="textMuted">
              Market value
            </Txt>
            <Txt variant={isCrore(marketValuePaise) ? "displaySmall" : "display"}>
              {formatRupees(marketValuePaise)}
            </Txt>
            {kind === "manual" ? (
              <Txt variant="small" color="textMuted">
                {`Last updated ${formatDate(indiaDate(holding.updatedAt))}`}
              </Txt>
            ) : null}
          </View>
        ) : pureGoldMg !== null ? (
          <View accessible style={styles.figure}>
            <Txt variant="small" color="textMuted">
              Pure gold
            </Txt>
            <Txt variant="display">{formatWeight(pureGoldMg)}</Txt>
            <Txt variant="small" color="textMuted">
              Value not available yet
            </Txt>
          </View>
        ) : null}
      </View>

      {pair.length > 0 ? <Pair items={pair} /> : null}

      {sold ? (
        <Section title="Sale">
          <Rows>
            {soldOn !== null ? <Row label="Sold on" value={formatDate(soldOn)} /> : null}
            {salePricePaise !== null ? <Row label="Sale price" value={formatExactRupees(salePricePaise)} /> : null}
            {realizedGainPaise !== null ? (
              <Row label="Realised gain" value={formatGain(realizedGainPaise)} valueColor={gainTone(realizedGainPaise)} />
            ) : null}
          </Rows>
        </Section>
      ) : (
        <Section title="Cost">
          <Rows>
            {purchasePricePaise !== null ? (
              <Row label="Total price" value={formatExactRupees(purchasePricePaise)} />
            ) : (
              <Row label={<Txt color="textMuted">No price recorded. Add one to see your gain.</Txt>} />
            )}
            {sunkChargesPaise !== null ? (
              <Row
                label="Making charges and GST"
                note="Not recoverable on sale"
                value={formatExactRupees(sunkChargesPaise)}
              />
            ) : null}
          </Rows>
        </Section>
      )}

      <Section title="Details">
        <Rows>
          {detailRows(holding, valuation).map((detail) => (
            <Row
              key={detail.label}
              label={detail.label}
              value={detail.value}
              valueColor={detail.missing ? "textMuted" : undefined}
            />
          ))}
        </Rows>
      </Section>

      <View style={styles.actions}>
        {sold ? null : (
          <View style={styles.action}>
            <Button title="Record sale" onPress={onSale} disabled={deleting} />
          </View>
        )}
        <View style={styles.action}>
          <Button title="Delete" variant="danger" onPress={onDelete} disabled={deleting} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space[5] },
  hero: { alignItems: "center", gap: space[1] },
  centre: { textAlign: "center" },
  badge: { alignItems: "center" },
  figure: { alignItems: "center", alignSelf: "stretch", marginTop: space[2] },
  actions: { flexDirection: "row", gap: space[2] },
  action: { flex: 1 },
});
