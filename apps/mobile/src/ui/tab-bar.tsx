import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fonts, radius, space, useTheme } from "../theme";
import { Icon, type IconName } from "./icon";
import { Txt } from "./txt";

export type Tab = {
  key: string;
  title: string;
  icon: IconName;
  current: boolean;
  onPress: () => void;
};

export type TabBarProps = {
  tabs: Tab[];
  /** The wide slot. Left out while the screen has its own first step. */
  action?: { title: string; onPress: () => void };
};

// Past this the labels need the whole width, so the slot goes above them.
const STACK_FROM = 1.3;
const NARROW = 340;

export function TabBar({ tabs, action }: TabBarProps) {
  const { color } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const stacked = fontScale >= STACK_FROM;
  const beside = action !== undefined && !stacked;

  const slot = action ? (
    <Pressable
      onPress={action.onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.slot,
        beside && styles.beside,
        { backgroundColor: pressed ? color.accentStrong : color.accent },
      ]}
    >
      {width < NARROW ? null : <Icon name="plus" size={20} color="onAccent" />}
      <Txt color="onAccent" numberOfLines={1} maxFontSizeMultiplier={STACK_FROM} style={styles.action}>
        {action.title}
      </Txt>
    </Pressable>
  ) : null;

  return (
    <View
      style={[styles.bar, { paddingBottom: bottom, backgroundColor: color.bg, borderTopColor: color.border }]}
    >
      {stacked && slot ? <View style={styles.above}>{slot}</View> : null}
      <View style={[styles.row, beside && styles.spaced]}>
        <View accessibilityRole="tablist" style={[styles.tabs, !beside && styles.wide]}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={tab.onPress}
              accessibilityRole="tab"
              accessibilityLabel={tab.title}
              accessibilityState={{ selected: tab.current }}
              style={({ pressed }) => [styles.tab, beside ? { width: width < NARROW ? 67 : 74 } : styles.even, pressed && styles.pressed]}
            >
              {tab.current ? <View style={[styles.mark, { backgroundColor: color.goldMark }]} /> : null}
              <Icon name={tab.icon} color={tab.current ? "text" : "textMuted"} />
              <Txt
                variant="label"
                color={tab.current ? "text" : "textMuted"}
                numberOfLines={1}
                maxFontSizeMultiplier={stacked ? 1.4 : 1.1}
                style={[styles.label, width < NARROW && styles.small, tab.current && styles.strong]}
              >
                {tab.title}
              </Txt>
            </Pressable>
          ))}
        </View>
        {beside ? slot : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopWidth: StyleSheet.hairlineWidth },
  row: { minHeight: 72, flexDirection: "row", alignItems: "center" },
  spaced: { paddingLeft: space[1], paddingRight: 14 },
  above: { paddingHorizontal: space[4], paddingVertical: space[2] },
  tabs: { flexDirection: "row", alignSelf: "stretch" },
  wide: { flex: 1 },
  tab: { alignItems: "center", justifyContent: "center", gap: 3 },
  even: { flex: 1 },
  mark: { position: "absolute", top: 0, width: 28, height: 2, borderBottomLeftRadius: 2, borderBottomRightRadius: 2 },
  label: { fontFamily: fonts.regular },
  small: { fontSize: 13 },
  strong: { fontFamily: fonts.semibold },
  slot: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: space[2],
    borderRadius: radius.pill,
  },
  beside: { flex: 1, maxWidth: 210, marginLeft: "auto" },
  action: { fontFamily: fonts.semibold, fontSize: 16 },
  pressed: { opacity: 0.6 },
});
