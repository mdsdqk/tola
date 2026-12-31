import type { ReactNode } from "react";
import { Pressable, type PressableProps, StyleSheet } from "react-native";

import { fonts, radius, space, useTheme } from "../theme";
import { Txt } from "./txt";

export type ChipProps = Pick<PressableProps, "onPress" | "accessibilityRole" | "accessibilityState"> & {
  title: string;
  checked?: boolean;
  /** The emblem, dot or icon before the title. */
  children?: ReactNode;
};

export function Chip({ title, checked = false, children, ...press }: ChipProps) {
  const { color } = useTheme();
  return (
    <Pressable
      {...press}
      style={({ pressed }) => [
        styles.chip,
        {
          borderColor: checked ? color.accent : color.fieldBorder,
          backgroundColor: checked ? color.accentSoft : pressed ? color.pressed : color.bg,
        },
      ]}
    >
      {children}
      <Txt color={checked ? "accentStrong" : "text"} style={[styles.title, checked && styles.checked]}>
        {title}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: space[1],
    borderWidth: 1,
    borderRadius: radius.control,
  },
  title: { flexShrink: 1 },
  checked: { fontFamily: fonts.semibold },
});
