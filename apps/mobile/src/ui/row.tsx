import type { ReactNode } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import { type ColorToken, type ColorValue, LARGE_TEXT, space, useTheme } from "../theme";
import { Dot } from "./dot";
import { Icon } from "./icon";
import { Txt } from "./txt";

export type RowProps = {
  label: ReactNode;
  note?: ReactNode;
  value?: string;
  valueColor?: ColorToken;
  total?: boolean;
  onPress?: () => void;
  right?: ReactNode;
  /** A colour before the label, as in Allocation. */
  dot?: ColorValue;
  /** No rule below, for a row alone in a card. */
  plain?: boolean;
};

export function Row({ label, note, value, valueColor, total = false, onPress, right, dot, plain = false }: RowProps) {
  const { color } = useTheme();
  const stack = useWindowDimensions().fontScale >= LARGE_TEXT;
  const variant = total ? "strong" : "body";
  const style = [
    styles.row,
    stack && styles.stacked,
    !stack && (right || onPress || dot) ? styles.centred : null,
    { borderBottomColor: total ? color.frame : color.border },
    plain && styles.plain,
  ];

  const content = (
    <>
      <View style={[styles.lead, !stack && styles.fill]}>
        {dot ? <Dot color={dot} /> : null}
        <View style={styles.text}>
          {typeof label === "string" ? <Txt variant={variant}>{label}</Txt> : label}
          {typeof note === "string" ? (
            <Txt variant="small" color="textMuted">
              {note}
            </Txt>
          ) : (
            note
          )}
        </View>
      </View>
      {value !== undefined ? (
        <Txt variant={variant} color={valueColor} tabular style={!stack && styles.value}>
          {value}
        </Txt>
      ) : null}
      {right}
      {onPress && !right ? (
        <View style={[styles.chevron, stack && styles.chevronStacked]}>
          <Icon name="next" size={17} color="textMuted" />
        </View>
      ) : null}
    </>
  );

  if (!onPress) return <View style={style}>{content}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [style, pressed && { backgroundColor: color.surface2 }]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: space[4],
    paddingVertical: space[3],
    borderBottomWidth: 1,
  },
  stacked: { flexDirection: "column", alignItems: "flex-start", gap: space[1] },
  centred: { alignItems: "center" },
  plain: { borderBottomWidth: 0 },
  lead: { flexDirection: "row", alignItems: "center", gap: space[2] },
  fill: { flex: 1 },
  text: { flexShrink: 1 },
  value: { maxWidth: "60%", textAlign: "right" },
  chevron: { marginLeft: -space[2] },
  chevronStacked: { position: "absolute", right: 0, top: space[4] },
});
