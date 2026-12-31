import { type ComponentRef, memo, useEffect, useRef } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import type { HoldingRow } from "@/data";
import { leaveFrom } from "@/lib/travel";
import { EASE_OUT, fonts, LARGE_TEXT, space, useTheme } from "@/theme";
import { formOf, PiecePicture, Txt } from "@/ui";

import { holdingRowText } from "./row-text";

export type HoldingListRowProps = {
  row: HoldingRow;
  /** Just saved or brought back, so it's pointed out once. */
  landing?: boolean;
  onPress: (id: string) => void;
};

const PICTURE = 64;
// After the form has gone, or nobody would see it.
const LANDING_WAIT = 250;

export const HoldingListRow = memo(function HoldingListRow({ row, landing = false, onPress }: HoldingListRowProps) {
  const { color } = useTheme();
  const stack = useWindowDimensions().fontScale >= LARGE_TEXT;
  const picture = useRef<ComponentRef<typeof View>>(null);
  const text = holdingRowText(row);
  const { id } = row.holding;

  const landed = useSharedValue(1);
  useEffect(() => {
    if (!landing) return;
    landed.value = 0;
    landed.value = withDelay(LANDING_WAIT, withTiming(1, { duration: 1400, easing: Easing.bezier(...EASE_OUT) }));
  }, [landing, landed]);
  const land = useAnimatedStyle(() => ({
    opacity: interpolate(landed.value, [0, 0.35], [0, 1], "clamp"),
    transform: [{ translateY: interpolate(landed.value, [0, 0.35], [-26, 0], "clamp") }],
    backgroundColor: interpolateColor(landed.value, [0, 0.35, 0.7, 1], [color.accentSoft, color.accentSoft, color.accentSoft, color.bg]),
  }));

  function press() {
    // Measured now, as the list may have moved since it was drawn.
    picture.current?.measureInWindow((x, y, size) => leaveFrom(id, { x, y, size }));
    onPress(id);
  }

  return (
    <Animated.View style={land}>
      <Pressable
        onPress={press}
        accessibilityRole="button"
        accessibilityLabel={text.accessibilityLabel}
        style={({ pressed }) => [
          styles.row,
          stack && styles.stacked,
          { borderBottomColor: color.border },
          pressed && { backgroundColor: color.pressed },
        ]}
      >
        <View ref={picture} collapsable={false}>
          <PiecePicture form={formOf(row.holding)} owner={row.member.index} size={PICTURE} />
        </View>
        <View style={styles.lead}>
          <Txt numberOfLines={2} style={styles.name}>
            {text.name}
          </Txt>
          <Txt variant="small" color="textMuted">
            {text.meta}
          </Txt>
        </View>
        <View style={[styles.trail, stack && styles.trailStacked]}>
          {text.value ? <Txt variant="figure">{text.value}</Txt> : null}
          {text.below ? (
            <Txt
              variant="small"
              color={text.belowTone === "gain" ? "positive" : text.belowTone === "loss" ? "negative" : "textMuted"}
              style={text.belowTone !== "muted" && styles.strong}
            >
              {text.below}
            </Txt>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  row: {
    minHeight: 84,
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    paddingHorizontal: space[4],
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  stacked: { flexWrap: "wrap" },
  lead: { flex: 1, minWidth: 0 },
  name: { fontFamily: fonts.semibold, lineHeight: 23 },
  strong: { fontFamily: fonts.semibold },
  trail: { alignItems: "flex-end" },
  trailStacked: { alignItems: "flex-start", width: "100%" },
});
