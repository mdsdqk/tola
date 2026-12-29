import type { Kind } from "@tola/core";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import { radius, space, useTheme } from "../theme";
import { Emblem } from "./emblem";
import { Txt } from "./txt";

export type KindPickerProps = {
  value: Kind | null;
  onChange: (value: Kind) => void;
};

const KINDS: { value: Kind; label: string }[] = [
  { value: "jewellery", label: "Jewellery" },
  { value: "coin", label: "Coin" },
  { value: "bar", label: "Bar" },
  { value: "digital", label: "Digital" },
  { value: "sgb", label: "SGB" },
  { value: "manual", label: "Other" },
];

export function KindPicker({ value, onChange }: KindPickerProps) {
  const { color } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  // Past this, "Jewellery" no longer fits a sixth of a narrow screen.
  const rows = fontScale > 1.1;

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Kind" style={[styles.group, rows && styles.wrap]}>
      {KINDS.map((kind) => {
        const checked = kind.value === value;
        const ink = checked ? "accentStrong" : "text";
        return (
          <Pressable
            key={kind.value}
            onPress={() => onChange(kind.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked, selected: checked }}
            style={({ pressed }) => [
              styles.cell,
              rows ? styles.third : kind.value === "jewellery" ? styles.wide : styles.even,
              { borderColor: checked ? color.selected : "transparent" },
              checked ? { backgroundColor: color.accentSoft } : pressed && { backgroundColor: color.surface2 },
            ]}
          >
            <Emblem form={kind.value} color={ink} />
            <Txt
              variant={width < 380 ? "caption" : "small"}
              color={ink}
              numberOfLines={1}
              adjustsFontSizeToFit
              style={styles.label}
            >
              {kind.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: "row", gap: space[1] },
  wrap: { flexWrap: "wrap" },
  cell: {
    minHeight: 66,
    alignItems: "center",
    justifyContent: "center",
    gap: space[1],
    paddingVertical: space[1],
    borderWidth: 1,
    borderRadius: radius.md,
  },
  even: { flex: 1 },
  wide: { flex: 1.2 },
  third: { flexBasis: "30%", flexGrow: 1 },
  label: { textAlign: "center" },
});
