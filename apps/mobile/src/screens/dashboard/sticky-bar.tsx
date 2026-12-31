import type { ReactNode } from "react";
import { StyleSheet } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { space, useTheme } from "@/theme";

export type StickyBarProps = {
  /** For taps and screen readers. Follows `down`, a moment later. */
  shown: boolean;
  /** 0 is out of sight and 1 in place. Moved without waiting for React, or a fast scroll passes it. */
  down: SharedValue<number>;
  children: ReactNode;
};

/** Comes down once the jewel has scrolled away. */
export function StickyBar({ shown, down, children }: StickyBarProps) {
  const { color } = useTheme();
  const { top } = useSafeAreaInsets();
  const place = useAnimatedStyle(() => ({ transform: [{ translateY: `${(down.value - 1) * 102}%` }] }));

  return (
    <Animated.View
      pointerEvents={shown ? "auto" : "none"}
      accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? "auto" : "no-hide-descendants"}
      style={[styles.bar, { paddingTop: top, backgroundColor: color.bg, borderBottomColor: color.border }, place]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[3],
    paddingHorizontal: 11,
    paddingRight: space[4],
    borderBottomWidth: 1,
  },
});
