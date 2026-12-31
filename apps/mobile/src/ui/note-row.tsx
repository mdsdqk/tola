import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { space } from "../theme";
import { DashedLine } from "./dashed-line";
import { Icon } from "./icon";
import { Txt } from "./txt";

export type NoteRowProps = {
  children: ReactNode;
  /** Opens the explanation, and adds the i icon. */
  onExplain?: () => void;
};

/** One line of true facts about the figures above it. */
export function NoteRow({ children, onExplain }: NoteRowProps) {
  const text = (
    <Txt color="textMuted" style={styles.text}>
      {children}
    </Txt>
  );
  return (
    <View>
      <DashedLine />
      {onExplain ? (
        <Pressable
          onPress={onExplain}
          accessibilityRole="button"
          accessibilityHint="Explains this"
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          {text}
          <Icon name="info" size={18} color="textMuted" />
        </Pressable>
      ) : (
        <View style={styles.row}>{text}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: space[2], paddingVertical: space[2] },
  text: { flex: 1, fontSize: 16, lineHeight: 22 },
  pressed: { opacity: 0.6 },
});
