import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { EASE_OUT, fonts, LARGE_TEXT, radius, space, useTheme } from "../theme";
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
};

export function Segmented<T extends string | number>({ options, value, onChange, label }: SegmentedProps<T>) {
  const { color } = useTheme();
  const large = useWindowDimensions().fontScale >= LARGE_TEXT;
  const [width, setWidth] = useState(0);
  const chosen = options.findIndex((option) => option.value === value);
  const cell = width / Math.max(1, options.length);

  // The mark glides between equal cells. At large text sizes they wrap, so each marks itself.
  const glides = !large && width > 0 && chosen >= 0;
  const left = useSharedValue(0);
  const placed = useRef(false);
  useEffect(() => {
    if (width === 0) return;
    const to = chosen * cell;
    // In its place from the start. Only a change glides.
    left.value = placed.current ? withTiming(to, { duration: 300, easing: Easing.bezier(...EASE_OUT) }) : to;
    placed.current = true;
  }, [left, chosen, cell, width]);
  const place = useAnimatedStyle(() => ({ transform: [{ translateX: left.value }] }));

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.group, large && styles.wrap, { backgroundColor: color.bg, borderColor: color.fieldBorder }]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width - 2)}
    >
      {glides ? (
        <Animated.View
          style={[styles.mark, { width: cell, backgroundColor: color.accentSoft, borderColor: color.accent }, place]}
        />
      ) : null}
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked, selected: checked }}
            accessibilityLabel={option.sub ? `${option.label}, ${option.sub}` : option.label}
            style={[
              styles.cell,
              large ? styles.fitted : styles.equal,
              checked && !glides ? { backgroundColor: color.accentSoft, borderColor: color.accent } : null,
            ]}
          >
            <Txt color={checked ? "accentStrong" : "text"} style={[styles.label, checked && styles.checked]}>
              {option.label}
            </Txt>
            {option.sub ? (
              <Txt variant="label" color={checked ? "accentStrong" : "textMuted"} style={styles.sub}>
                {option.sub}
              </Txt>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const INSIDE = radius.control - 1;

const styles = StyleSheet.create({
  group: { flexDirection: "row", borderWidth: 1, borderRadius: radius.control },
  wrap: { flexWrap: "wrap" },
  mark: { position: "absolute", top: 0, bottom: 0, left: 0, borderWidth: 1, borderRadius: INSIDE },
  cell: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: space[1],
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: INSIDE,
  },
  equal: { flex: 1, paddingHorizontal: 2 },
  fitted: { flexGrow: 1, paddingHorizontal: space[3] },
  label: { fontSize: 16, lineHeight: 20, textAlign: "center" },
  sub: { fontFamily: fonts.regular, lineHeight: 16, textAlign: "center" },
  checked: { fontFamily: fonts.medium },
});
