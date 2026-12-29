import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";

import {
  useDeductions,
  useHoldings,
  useLatestRate,
  useMembers,
  type HoldingsFilter,
} from "@/data";
import { space } from "@/theme";
import { Badge, Button, EmptyState, Screen, TextField, Txt } from "@/ui";

import { FilterSheet } from "./filter-sheet";
import {
  activeFilterCount,
  DEFAULT_FILTER,
  filterFromParams,
  filtersAreActive,
  firstParam,
  hasIncomingFilter,
} from "./filter";
import { holdingsSummaryLine, holdingsTotalPaise, showHoldingsTotal } from "./header-text";
import { HoldingListRow } from "./holding-list-row";

const TAB_EDGES = ["top", "right", "left"] as const;
const ALL_HOLDINGS: HoldingsFilter = { search: "", memberId: null, kinds: [], status: "all" };

export type HoldingsScreenProps = {
  memberId?: string | string[];
  kind?: string | string[];
  status?: string | string[];
  onParamsConsumed: () => void;
};

export function HoldingsScreen({ memberId, kind, status, onParamsConsumed }: HoldingsScreenProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<HoldingsFilter>(DEFAULT_FILTER);
  const [draft, setDraft] = useState<HoldingsFilter>(DEFAULT_FILTER);
  const [sheetOpen, setSheetOpen] = useState(false);

  const incoming = {
    memberId: firstParam(memberId),
    kind: firstParam(kind),
    status: firstParam(status),
  };

  useEffect(() => {
    if (!hasIncomingFilter(incoming)) return;
    const next = filterFromParams(incoming);
    setFilter(next);
    setDraft(next);
    onParamsConsumed();
  }, [incoming.memberId, incoming.kind, incoming.status, onParamsConsumed]);

  const rows = useHoldings(filter);
  const allRows = useHoldings(ALL_HOLDINGS);
  const members = useMembers();
  const rate = useLatestRate();
  const deductions = useDeductions();

  const openHolding = useCallback(
    (id: string) => {
      router.push(`/holdings/${id}`);
    },
    [router],
  );

  const addHolding = useCallback(() => {
    router.push("/holdings/new");
  }, [router]);

  const summary = useMemo(() => {
    if (!rows || !members || rate === undefined || !deductions) return "";
    const total = showHoldingsTotal(rows, rate) ? holdingsTotalPaise(rows, members, rate, deductions) : null;
    return holdingsSummaryLine(rows.length, total);
  }, [rows, members, rate, deductions]);

  if (rows === undefined || allRows === undefined || members === undefined || rate === undefined || deductions === undefined) {
    return <Screen edges={TAB_EDGES} scroll={false}>{null}</Screen>;
  }

  const noneAtAll = allRows.length === 0;
  const nothingHeld = !noneAtAll && rows.length === 0 && !filtersAreActive(filter);
  const noMatch = !noneAtAll && rows.length === 0 && filtersAreActive(filter);
  const badge = activeFilterCount(filter);

  function clearFilters() {
    setFilter(DEFAULT_FILTER);
    setDraft(DEFAULT_FILTER);
  }

  function showSold() {
    const next = { ...DEFAULT_FILTER, status: "sold" as const };
    setFilter(next);
    setDraft(next);
  }

  function openFilter() {
    setDraft(filter);
    setSheetOpen(true);
  }

  return (
    <Screen edges={TAB_EDGES} scroll={false}>
      <FlatList
        data={noneAtAll || noMatch || nothingHeld ? [] : rows}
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
                {noneAtAll ? null : (
                  <Txt variant="small" color="textMuted" tabular>
                    {summary}
                  </Txt>
                )}
              </View>
              {noneAtAll ? null : <Button title="Add holding" icon="plus" onPress={addHolding} variant="primary" />}
            </View>
            {noneAtAll ? null : (
              <View style={styles.search}>
                <View style={styles.searchField}>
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
                </View>
                <View>
                  <Button
                    title="Filter"
                    icon="filter"
                    onPress={openFilter}
                    accessibilityLabel={badge > 0 ? `Filter, ${badge} active` : undefined}
                  />
                  {badge > 0 ? (
                    <View style={styles.badge} pointerEvents="none" importantForAccessibility="no-hide-descendants">
                      <Badge text={String(badge)} />
                    </View>
                  ) : null}
                </View>
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          noneAtAll ? (
            <View style={styles.empty}>
              <EmptyState title="No holdings yet" />
              <Button title="Add holding" onPress={addHolding} variant="primary" />
            </View>
          ) : nothingHeld ? (
            <View style={styles.empty}>
              <EmptyState title="Nothing held now" />
              <Button title="Show sold holdings" onPress={showSold} />
            </View>
          ) : noMatch ? (
            <View style={styles.empty}>
              <EmptyState title="No holdings match" />
              <Button title="Clear filters" onPress={clearFilters} />
            </View>
          ) : undefined
        }
        contentContainerStyle={styles.list}
      />
      <FilterSheet
        visible={sheetOpen}
        draft={draft}
        onDraft={setDraft}
        onClear={() => setDraft({ ...DEFAULT_FILTER, search: draft.search })}
        onShow={() => {
          setFilter({ ...draft, search: filter.search });
          setSheetOpen(false);
        }}
        onClose={() => setSheetOpen(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: space[5], flexGrow: 1 },
  header: { paddingTop: space[4], gap: space[4], marginBottom: space[2] },
  pageHead: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: space[3] },
  titles: { flexShrink: 1, gap: space[1] },
  search: { flexDirection: "row", alignItems: "center", gap: space[2] },
  searchField: { flex: 1 },
  badge: { position: "absolute", top: -8, right: 0 },
  empty: { alignItems: "center", gap: space[3] },
});
