import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { radius, space, useTheme } from "@/theme";
import { Icon, Txt } from "@/ui";

export type MoreDetailsProps = {
  open: boolean;
  /** What is inside, for the closed state. */
  summary: string;
  onToggle: () => void;
  children: ReactNode;
};

export function MoreDetails({ open, summary, onToggle, children }: MoreDetailsProps) {
  const { color } = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: color.surface, borderColor: color.border }]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.head, pressed && { backgroundColor: color.surface2 }]}
      >
        <Icon name="file" />
        <View style={styles.text}>
          <Txt>
            More details
            <Txt variant="small" color="textMuted">
              {"  Optional"}
            </Txt>
          </Txt>
          <Txt variant="caption" color="textMuted">
            {summary}
          </Txt>
        </View>
        <View style={open && styles.flipped}>
          <Icon name="down" />
        </View>
      </Pressable>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: radius.md },
  head: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    borderRadius: radius.md,
  },
  text: { flex: 1 },
  flipped: { transform: [{ rotate: "180deg" }] },
  body: { gap: space[4], paddingHorizontal: space[4], paddingBottom: space[4] },
});
