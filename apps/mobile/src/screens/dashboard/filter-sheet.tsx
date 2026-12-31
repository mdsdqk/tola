import { StyleSheet, View } from "react-native";

import type { GoldFilter, Household } from "@/data";
import { space, useTheme } from "@/theme";
import { ChipGroup, Sheet, Txt } from "@/ui";

import { keyName } from "./filter-title";

export type FilterSheetProps = {
  household: Household;
  filter: GoldFilter | null;
  onPick: (filter: GoldFilter | null) => void;
  onClose: () => void;
};

const GROUPS: { by: GoldFilter["by"]; label: string }[] = [
  { by: "member", label: "Person" },
  { by: "purity", label: "Purity" },
  { by: "kind", label: "Type" },
];

export function FilterSheet({ household, filter, onPick, onClose }: FilterSheetProps) {
  const { memberColor, purityColor } = useTheme();
  const { choices, members } = household;

  const dot = (by: GoldFilter["by"], key: string) => {
    if (by === "member") return memberColor(members.find((member) => member.id === key)?.index ?? 0);
    return by === "purity" ? purityColor(key) : undefined;
  };

  return (
    <Sheet title="Show" onClose={onClose}>
      {(close) => {
        const pick = (next: GoldFilter | null) => {
          onPick(next);
          close();
        };
        return (
          <View style={styles.groups}>
            <ChipGroup
              label="Everything"
              options={[{ value: "all", label: "All your gold" }]}
              value={filter ? null : "all"}
              onChange={() => pick(null)}
            />
            {GROUPS.map(({ by, label }) => (
              <View key={by} style={styles.group}>
                <Txt accessibilityRole="header" variant="strong">
                  {label}
                </Txt>
                <ChipGroup
                  label={label}
                  options={choices[by].map((key) => ({ value: key, label: keyName({ by, key }, members), dot: dot(by, key) }))}
                  value={filter?.by === by ? filter.key : null}
                  onChange={(key) => pick({ by, key })}
                />
              </View>
            ))}
          </View>
        );
      }}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  groups: { gap: 18, paddingTop: 14 },
  group: { gap: space[2] },
});
