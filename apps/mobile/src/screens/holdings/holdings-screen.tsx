import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";

import { type HoldingRow, useDeductions, useHoldings, useLatestRate, useMembers } from "@/data";
import { close, open } from "@/lib/navigate";
import { space, useTheme } from "@/theme";
import { Button, ChipGroup, EmptyState, Row, Screen, TextField, Txt } from "@/ui";

import { EVERYONE, filterAfterChange, type ListFilter, showsSearch, visibleRows } from "./filter";
import { holdingsSummaryLine, holdingsTotalPaise, showHoldingsTotal } from "./header-text";
import { HoldingListRow } from "./holding-list-row";

const TAB_EDGES = ["top", "right", "left"] as const;
const SOLD_EDGES = ["right", "left"] as const;

const openHolding = (id: string) => open(`/holdings/${id}`);
const addHolding = () => open("/holdings/new");

export function HoldingsScreen() {
  const { memberColor } = useTheme();
  const [chosen, setFilter] = useState<ListFilter>(EVERYONE);
  const before = useRef<HoldingRow[] | undefined>(undefined);

  const all = useHoldings("held");
  const sold = useHoldings("sold");
  const members = useMembers();
  const rate = useLatestRate();
  const deductions = useDeductions();

  useEffect(() => {
    if (!all) return;
    const previous = before.current;
    before.current = all;
    if (previous) setFilter((current) => filterAfterChange(previous, all, current));
  }, [all]);

  // Someone who has been removed can't be chosen, and has no chip to undo it with.
  const owner = members?.find((member) => member.id === chosen.memberId);
  const filter = useMemo<ListFilter>(
    () => ({ memberId: owner?.id ?? null, search: chosen.search }),
    [owner?.id, chosen.search],
  );
  const rows = useMemo(() => (all ? visibleRows(all, filter) : []), [all, filter]);

  const summary = useMemo(() => {
    if (!members || rate === undefined || !deductions) return "";
    const total = showHoldingsTotal(rows, rate) ? holdingsTotalPaise(rows, members, rate, deductions) : null;
    return holdingsSummaryLine(rows.length, total);
  }, [rows, members, rate, deductions]);

  if (!all || !sold || !members || rate === undefined || !deductions) {
    return <Screen edges={TAB_EDGES} scroll={false}>{null}</Screen>;
  }

  const nothingHeld = all.length === 0;
  const searching = filter.search.trim() !== "";

  return (
    <Screen edges={TAB_EDGES} scroll={false}>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.holding.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        renderItem={({ item }) => <HoldingListRow row={item} onPress={openHolding} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.pageHead}>
              <View style={styles.titles}>
                <Txt variant="displaySmall" accessibilityRole="header">
                  Holdings
                </Txt>
                {nothingHeld ? null : (
                  <Txt variant="small" color="textMuted" tabular>
                    {summary}
                  </Txt>
                )}
              </View>
              {nothingHeld ? null : <Button title="Add holding" icon="plus" onPress={addHolding} variant="primary" />}
            </View>
            {!nothingHeld && members.length > 1 ? (
              <ChipGroup
                scroll
                label="Whose"
                value={filter.memberId ?? ""}
                // A search for one person's piece means nothing for the next.
                onChange={(id) => setFilter({ memberId: id === "" ? null : id, search: "" })}
                options={[
                  { value: "", label: "Everyone" },
                  ...members.map((member) => ({
                    value: member.id,
                    label: member.name,
                    dot: memberColor(member.index),
                  })),
                ]}
              />
            ) : null}
            {showsSearch(all, filter) ? (
              <TextField
                label="Search by name"
                labelHidden
                icon="search"
                placeholder="Search by name"
                value={filter.search}
                onChangeText={(search) => setFilter((current) => ({ ...current, search }))}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
              />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          searching ? (
            <EmptyState title="No piece has that name" />
          ) : owner && !nothingHeld ? (
            <EmptyState title={`${owner.name} has nothing here yet`} />
          ) : (
            <EmptyState title="Nothing added yet" action={{ title: "Add your first piece", onPress: addHolding }} />
          )
        }
        ListFooterComponent={
          sold.length > 0 ? (
            <Row plain label={`Sold (${sold.length})`} onPress={() => open("/holdings/sold")} />
          ) : undefined
        }
        contentContainerStyle={styles.list}
      />
    </Screen>
  );
}

/** Everything sold, whoever owned it. The native header covers the top. */
export function SoldScreen() {
  const rows = useHoldings("sold");
  const goBack = useCallback(() => close("/holdings"), []);

  if (!rows) return <Screen edges={SOLD_EDGES} scroll={false}>{null}</Screen>;

  return (
    <Screen edges={SOLD_EDGES} scroll={false}>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.holding.id}
        renderItem={({ item }) => <HoldingListRow row={item} onPress={openHolding} />}
        ListHeaderComponent={
          <Txt variant="title" accessibilityRole="header">
            Sold
          </Txt>
        }
        ListEmptyComponent={<EmptyState title="Nothing sold" action={{ title: "Back to holdings", onPress: goBack }} />}
        contentContainerStyle={styles.list}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: space[5], flexGrow: 1 },
  header: { paddingTop: space[4], gap: space[4], marginBottom: space[2] },
  pageHead: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: space[3] },
  titles: { flexShrink: 1, gap: space[1] },
});
