import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import { fonts, LARGE_TEXT, radius, space, useTheme } from "../theme";
import { Txt } from "./txt";

export type SegmentedOption<T extends string | number> = {
  value: T;
  label: string;
  sub?: string;
};

export type SegmentedProps<T extends string | number> = {
  options: SegmentedOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  label: string;
  trailing?: { title: string; onPress: () => void };
  /** As wide as its words, with a quieter edge: for a section head. */
  compact?: boolean;
};

export function Segmented<T extends string | number>({ options, value, onChange, label, trailing, compact }: SegmentedProps<T>) {
  const { color } = useTheme();
  const large = useWindowDimensions().fontScale >= LARGE_TEXT;
  const size = compact || large ? styles.fitted : styles.equal;

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.group, { backgroundColor: color.surface, borderColor: compact ? color.border : color.fieldBorder }]}
    >
      {options.map((option) => {
        const checked = option.value === value;
        const ink = checked ? "accentStrong" : "text";
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked, selected: checked }}
            accessibilityLabel={option.sub ? `${option.label}, ${option.sub}` : option.label}
            style={({ pressed }) => [
              styles.cell,
              size,
              { borderColor: checked ? color.selected : "transparent" },
              checked ? { backgroundColor: color.accentSoft } : pressed && { backgroundColor: color.surface2 },
            ]}
          >
            <Txt color={ink} style={[styles.label, checked && styles.checked]}>
              {option.label}
            </Txt>
            {option.sub ? (
              <Txt variant="caption" color={checked ? "accentStrong" : "textMuted"} tabular style={styles.label}>
                {option.sub}
              </Txt>
            ) : null}
          </Pressable>
        );
      })}
      {trailing ? (
        <Pressable
          onPress={trailing.onPress}
          accessibilityRole="button"
          style={({ pressed }) => [styles.cell, size, styles.trailing, pressed && { backgroundColor: color.surface2 }]}
        >
          <Txt variant="small" style={styles.label}>
            {trailing.title}
          </Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: "row", flexWrap: "wrap", borderWidth: 1, borderRadius: radius.md },
  cell: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: space[1],
    borderWidth: 1,
    borderRadius: 9,
  },
  equal: { flex: 1, paddingHorizontal: space[1] },
  fitted: { flexGrow: 1, paddingHorizontal: space[3] },
  trailing: { borderColor: "transparent" },
  label: { textAlign: "center", lineHeight: 21 },
  checked: { fontFamily: fonts.medium },
});
