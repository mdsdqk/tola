import { formatRupees, formatWeight } from "@tola/core";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type GoldFilter, type HoldingRow, useHoldings, useHousehold } from "@/data";
import { addGold, setAddOwner } from "@/lib/add-gold";
import { feel } from "@/lib/feel";
import { takeLanded, takeShownOwner } from "@/lib/landing";
import { close, open } from "@/lib/navigate";
import { plural } from "@/lib/plural";
import { MAX_WIDTH, space, useTheme } from "@/theme";
import { BodySheet, ChipGroup, CountUp, EmptyState, KeyboardRoom, Row, Screen, StatusStrip, TextField, Tint, Txt, useStatusStrip } from "@/ui";

import { EVERYONE, filterAfterChange, type ListFilter, showsSearch, visibleRows } from "./filter";
import { HoldingListRow } from "./holding-list-row";

const SOLD_EDGES = ["right", "left"] as const;

const openHolding = (id: string) => open(`/holdings/${id}`);

export function HoldingsScreen() {
  const { color, memberColor, memberTint } = useTheme();
  const { top } = useSafeAreaInsets();
  const [chosen, setFilter] = useState<ListFilter>(EVERYONE);
  const [landing, setLanding] = useState<string | null>(null);
  const before = useRef<HoldingRow[] | undefined>(undefined);
  const strip = useStatusStrip();
  const list = useRef<FlatList<HoldingRow>>(null);

  const all = useHoldings("held");
  const sold = useHoldings("sold");
  const total = useHousehold(chosen.memberId === null ? null : memberFilter(chosen.memberId));

  const land = useCallback(() => {
    const id = takeLanded();
    if (id === null) return;
    setLanding(id);
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, []);

  useEffect(() => {
    if (!all) return;
    const previous = before.current;
    before.current = all;
    if (previous) setFilter((current) => filterAfterChange(previous, all, current));
    land();
  }, [all, land]);

  // Only once: a row that scrolls out and back again hasn't just arrived.
  useEffect(() => {
    if (landing === null) return;
    const over = setTimeout(() => setLanding(null), 2000);
    return () => clearTimeout(over);
  }, [landing]);

  // Someone who has been removed can't be chosen, and has no chip to undo it with.
  const members = total?.members;
  const owner = members?.find((member) => member.id === chosen.memberId);
  const ownerId = owner?.id ?? null;
  const filter = useMemo<ListFilter>(() => ({ memberId: ownerId, search: chosen.search }), [ownerId, chosen.search]);
  const rows = useMemo(() => (all ? visibleRows(all, filter) : []), [all, filter]);

  useFocusEffect(useCallback(() => setAddOwner(ownerId), [ownerId]));
  useFocusEffect(land);
  useFocusEffect(
    useCallback(() => {
      const memberId = takeShownOwner();
      if (memberId !== null) setFilter({ memberId, search: "" });
    }, []),
  );

  // Or the total would stay on someone who has been removed, above everyone's pieces.
  const gone = members !== undefined && chosen.memberId !== null && ownerId === null;
  useEffect(() => {
    if (gone) setFilter((current) => ({ ...current, memberId: null }));
  }, [gone]);

  if (!all || !sold || !total || !members) return <View style={[styles.fill, { backgroundColor: color.bg }]} />;

  const { valuePaise, weightMg, pieceCount } = total.overview;
  const count = plural(pieceCount, "piece");
  const nothing = all.length === 0;
  const searching = filter.search.trim() !== "";

  return (
    <View style={[styles.fill, { backgroundColor: color.bg }]}>
      <KeyboardRoom>
        <FlatList
          ref={list}
          data={rows}
          keyExtractor={(item) => item.holding.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onScroll={strip.onScroll}
          scrollEventThrottle={32}
          renderItem={({ item }) => (
            <View style={styles.page}>
              <HoldingListRow row={item} landing={item.holding.id === landing} onPress={openHolding} />
            </View>
          )}
          ListHeaderComponent={
            <View>
              <View style={[styles.top, { paddingTop: top + 14 }]}>
                <Tint from={owner ? memberTint(owner.index) : "sand"} />
                <Txt variant="scope" color="textMuted" accessibilityRole="header" style={styles.heading}>
                  Holdings
                </Txt>
                {valuePaise === null ? (
                  <Txt variant="big">{formatWeight(weightMg)}</Txt>
                ) : (
                  <CountUp variant="big" value={valuePaise} format={formatRupees} />
                )}
                <Txt variant="strong">
                  {valuePaise === null || weightMg === 0 ? count : `${formatWeight(weightMg)}, ${count}`}
                </Txt>
              </View>
              <BodySheet>
                {nothing ? null : (
                  <View style={styles.tools}>
                    {members.length > 1 ? (
                      <ChipGroup
                        scroll
                        label="Whose"
                        value={ownerId ?? ""}
                        onChange={(id) => {
                          feel.choose();
                          // A search for one person's piece means nothing for the next.
                          setFilter({ memberId: id === "" ? null : id, search: "" });
                        }}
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
                )}
              </BodySheet>
            </View>
          }
          ListEmptyComponent={
            searching ? (
              <EmptyState title="No piece has that name" />
            ) : owner && !nothing ? (
              <EmptyState
                title={`${owner.name} has nothing here yet`}
                action={{ title: `Add gold for ${owner.name}`, onPress: () => addGold(owner.id) }}
              />
            ) : (
              <EmptyState
                title="Nothing added yet"
                body="Pieces you add show up here, newest first."
                action={{ title: "Add your first piece", onPress: () => addGold(null) }}
              />
            )
          }
          ListFooterComponent={
            sold.length > 0 ? (
              <View style={[styles.page, styles.sold]}>
                <Row plain label={`Sold (${sold.length})`} onPress={() => open("/holdings/sold")} />
              </View>
            ) : undefined
          }
          contentContainerStyle={styles.list}
        />
      </KeyboardRoom>
      <StatusStrip shown={strip.under} />
    </View>
  );
}

const memberFilter = (key: string): GoldFilter => ({ by: "member", key });

/** Everything sold, whoever owned it. The native header covers the top. */
export function SoldScreen() {
  const rows = useHoldings("sold");
  const goBack = useCallback(() => close("/holdings"), []);

  if (!rows) return <Screen edges={SOLD_EDGES} scroll={false}>{null}</Screen>;

  return (
    <Screen edges={SOLD_EDGES} scroll={false} flush>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.holding.id}
        renderItem={({ item }) => (
          <View style={styles.page}>
            <HoldingListRow row={item} onPress={openHolding} />
          </View>
        )}
        ListHeaderComponent={
          <Txt variant="title" accessibilityRole="header" style={styles.sold}>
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
  fill: { flex: 1 },
  list: { flexGrow: 1, paddingBottom: space[5] },
  page: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
  top: { alignItems: "center", paddingHorizontal: space[4], paddingBottom: 54 },
  heading: { marginBottom: space[1] },
  tools: { gap: space[3], paddingBottom: space[3] },
  sold: { paddingHorizontal: space[4] },
});
