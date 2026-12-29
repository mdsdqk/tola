import type { ReactNode } from "react";
import { Pressable, type PressableProps, StyleSheet } from "react-native";

import { radius, space, useTheme } from "../theme";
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
          borderColor: checked ? color.selected : color.fieldBorder,
          backgroundColor: checked ? color.accentSoft : pressed ? color.surface2 : color.surface,
        },
      ]}
    >
      {children}
      <Txt color={checked ? "accentStrong" : "text"} style={styles.title}>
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
    gap: 7,
    paddingHorizontal: space[3],
    paddingVertical: space[1],
    borderWidth: 1,
    borderRadius: radius.md,
  },
  title: { flexShrink: 1 },
});
