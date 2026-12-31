import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "../theme";
import { Icon } from "./icon";
import { Txt } from "./txt";

export type ScopeHeadingProps = {
  /** "Your gold", or what the filter picked: "Asha's gold", "22K gold". */
  title: string;
  filtered: boolean;
  onPick: () => void;
  onClear: () => void;
  maxWidth?: number;
};

/** The heading and the filter in one. It keeps its place and style whether or not one is on. */
export function ScopeHeading({ title, filtered, onPick, onClear, maxWidth }: ScopeHeadingProps) {
  const { color } = useTheme();
  return (
    <View style={[styles.scope, { maxWidth }]}>
      <Pressable
        onPress={onPick}
        accessibilityRole="button"
        accessibilityLabel={`Showing ${title}. Change`}
        style={({ pressed }) => [styles.pick, pressed && styles.pressed]}
      >
        <Txt variant="scope" color="textMuted" numberOfLines={1} maxFontSizeMultiplier={1.6} style={styles.title}>
          {title}
        </Txt>
        {filtered ? null : <Icon name="down" size={18} color="textMuted" />}
      </Pressable>
      {filtered ? (
        <Pressable
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel="Show all your gold"
          style={({ pressed }) => [styles.clear, pressed && { backgroundColor: color.pressed }]}
        >
          <Icon name="close" size={18} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  scope: { flexDirection: "row", alignItems: "center" },
  pick: { minHeight: 48, flexShrink: 1, flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 5 },
  title: { flexShrink: 1 },
  clear: { width: 48, height: 48, marginRight: -14, alignItems: "center", justifyContent: "center", borderRadius: 24 },
  pressed: { opacity: 0.6 },
});
