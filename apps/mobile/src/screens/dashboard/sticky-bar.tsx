import { type ReactNode, useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EASE_OUT, space, useTheme } from "@/theme";

export type StickyBarProps = {
  shown: boolean;
  children: ReactNode;
};

/** Comes down once the jewel has scrolled away. */
export function StickyBar({ shown, children }: StickyBarProps) {
  const { color } = useTheme();
  const { top } = useSafeAreaInsets();
  const down = useSharedValue(0);
  useEffect(() => {
    down.value = withTiming(shown ? 1 : 0, { duration: 260, easing: Easing.bezier(...EASE_OUT) });
  }, [down, shown]);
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
