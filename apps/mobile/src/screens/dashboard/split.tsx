import { formatPercentWhole, formatRupees, formatWeight } from "@tola/core";
import { useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import type { GoldFilter, Household } from "@/data";
import { feel } from "@/lib/feel";
import { fonts, LARGE_TEXT, radius, space, useTheme } from "@/theme";
import { Dot, Icon, Section, Segmented, ShareBar, Txt } from "@/ui";

import { isKind, keyName } from "./filter-title";

export type SplitProps = {
  household: Household;
  filter: GoldFilter | null;
  onFilter: (filter: GoldFilter | null) => void;
};

const TABS: { value: GoldFilter["by"]; label: string }[] = [
  { value: "member", label: "Person" },
  { value: "purity", label: "Purity" },
  { value: "kind", label: "Type" },
];

/** How it's split, by whatever has more than one part. A row filters the whole page. */
export function Split({ household, filter, onFilter }: SplitProps) {
  const theme = useTheme();
  const large = useWindowDimensions().fontScale >= LARGE_TEXT;
  const [chosen, setChosen] = useState<GoldFilter["by"]>("member");
  const { split, members } = household;

  const tabs = TABS.filter(({ value }) => filter?.by === value || split[value].length > 1);
  const by = (tabs.find((tab) => tab.value === chosen) ?? tabs[0])?.value;
  if (!by || (household.pieces.length < 2 && !filter)) return null;

  const colorOf = (key: string) => {
    if (by === "member") return theme.memberColor(members.find((member) => member.id === key)?.index ?? 0);
    if (by === "purity") return theme.purityColor(key);
    return isKind(key) ? theme.kindColor(key) : theme.color.border;
  };
  const picked = (key: string) => filter?.by === by && filter.key === key;

  return (
    <Section title="How it's split">
      <Txt variant="small" color="textMuted" style={styles.hint}>
        Tap one to see only that
      </Txt>
      {tabs.length > 1 ? (
        <Segmented
          label="Split by"
          options={tabs}
          value={by}
          onChange={(next) => {
            feel.choose();
            setChosen(next);
          }}
        />
      ) : null}
      <View style={styles.bar}>
        <ShareBar
          parts={split[by].map(({ key, shareBps }) => ({
            key,
            share: shareBps,
            color: colorOf(key),
            faded: filter?.by === by && !picked(key),
          }))}
        />
      </View>
      {split[by].map(({ key, weightMg, valuePaise, shareBps }) => {
        const name = keyName({ by, key }, members);
        const on = picked(key);
        const weight = formatWeight(weightMg);
        const main = valuePaise === null ? weight : formatRupees(valuePaise);
        return (
          <Pressable
            key={key}
            onPress={() => onFilter(on ? null : { by, key })}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${name}, ${main}, ${formatPercentWhole(shareBps)}`}
            accessibilityHint={on ? "Shows all your gold" : "Shows only this"}
            style={({ pressed }) => [
              styles.row,
              { borderBottomColor: theme.color.border },
              on && [styles.on, { backgroundColor: theme.color.accentSoft }],
              pressed && { backgroundColor: theme.color.pressed },
            ]}
          >
            <Dot color={colorOf(key)} />
            <View style={[styles.words, large && styles.stacked]}>
              <View style={styles.name}>
                <Txt style={styles.strong}>{name}</Txt>
                {valuePaise === null || weightMg === 0 ? null : (
                  <Txt variant="small" color="textMuted">
                    {weight}
                  </Txt>
                )}
              </View>
              <View style={!large && styles.figures}>
                <Txt variant="figure">{main}</Txt>
                <Txt variant="small" color="textMuted">
                  {formatPercentWhole(shareBps)}
                </Txt>
              </View>
            </View>
            <Icon name={on ? "close" : "next"} size={20} color="textMuted" />
          </Pressable>
        );
      })}
    </Section>
  );
}

const styles = StyleSheet.create({
  hint: { marginTop: -space[2], marginBottom: space[3] },
  bar: { marginTop: 14 },
  row: { minHeight: 60, flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: 10, borderBottomWidth: 1 },
  on: { borderRadius: radius.control, paddingHorizontal: 10 },
  words: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3] },
  stacked: { flexDirection: "column", alignItems: "flex-start", gap: 0 },
  name: { flexShrink: 1 },
  strong: { fontFamily: fonts.semibold },
  figures: { alignItems: "flex-end" },
});
