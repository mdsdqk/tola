import { Image } from "expo-image";
import { type ReactNode, useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { feel } from "../lib/feel";
import { type ColorValue, EASE_OUT, LARGE_TEXT, MAX_WIDTH, space } from "../theme";
import { HOUSEHOLD_HOMES, MEMBER_HOMES } from "./pictures";
import { Tint } from "./tint";

export type HomeJewelProps = {
  /** One person's place among the members, the household, or the plain one. */
  art: number | keyof typeof HOUSEHOLD_HOMES;
  tint: ColorValue;
  /** Turns only while someone can see it. */
  turning: boolean;
  /** Stays put while the page slides up over it. */
  scrollY?: SharedValue<number>;
  children: ReactNode;
};

const SIZE = 1.49;
const TOP = 1.075;
const CENTRE = 0.555;
/** Degrees a second. */
const IDLE = 3;
const FIRST = 70;
const FASTEST = 900;
const FLICK = 60;

/** How tall the top of the page is, for a screen this wide. */
export function homeJewelHeight(width: number): number {
  return Math.min(width, MAX_WIDTH) * TOP;
}

export function HomeJewel({ art, tint, turning, scrollY, children }: HomeJewelProps) {
  const { width, fontScale } = useWindowDimensions();
  const calm = useReducedMotion();
  const page = Math.min(width, MAX_WIDTH);
  const below = fontScale >= LARGE_TEXT;
  const size = page * SIZE;
  const height = page * TOP;
  const pictures = typeof art === "number" ? MEMBER_HOMES[art % MEMBER_HOMES.length] : HOUSEHOLD_HOMES[art];

  const arrived = useSharedValue(0);
  const angle = useSharedValue(0);
  const speed = useSharedValue(calm ? 0 : FIRST);
  const held = useSharedValue(false);
  const finger = useSharedValue({ angle: 0, time: 0 });

  useEffect(() => {
    arrived.value = withTiming(1, { duration: 900, easing: Easing.bezier(...EASE_OUT) });
  }, [arrived]);

  const frames = useFrameCallback(({ timeSincePreviousFrame }) => {
    if (held.value) return;
    const seconds = Math.min(0.05, (timeSincePreviousFrame ?? 0) / 1000);
    speed.value += (IDLE - speed.value) * Math.min(1, seconds * 1.3);
    angle.value += speed.value * seconds;
  }, false);
  const runs = turning && !calm;
  useEffect(() => {
    frames.setActive(runs);
    return () => frames.setActive(false);
  }, [frames, runs]);

  const flick = usePanGesture({
    enabled: !calm,
    activeOffsetX: [-14, 14],
    failOffsetY: [-14, 14],
    onActivate: (event) => {
      "worklet";
      held.value = true;
      speed.value = 0;
      finger.value = { angle: Math.atan2(event.y - size / 2, event.x - size / 2), time: performance.now() };
    },
    onUpdate: (event) => {
      "worklet";
      const now = performance.now();
      const at = Math.atan2(event.y - size / 2, event.x - size / 2);
      let moved = ((at - finger.value.angle) * 180) / Math.PI;
      moved -= 360 * Math.round(moved / 360);
      angle.value += moved;
      const fast = (moved / Math.max(1, now - finger.value.time)) * 1000;
      speed.value = Math.max(-FASTEST, Math.min(FASTEST, fast));
      finger.value = { angle: at, time: now };
    },
    onFinalize: () => {
      "worklet";
      if (held.value && Math.abs(speed.value) > FLICK) scheduleOnRN(feel.choose);
      held.value = false;
    },
  });

  const stay = useAnimatedStyle(() => ({ transform: [{ translateY: below ? 0 : Math.max(0, scrollY?.value ?? 0) }] }));
  const arrive = useAnimatedStyle(() => ({
    opacity: arrived.value,
    transform: [{ scale: 1.12 - 0.12 * arrived.value }],
  }));
  const outer = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.value}deg` }] }));
  const inner = useAnimatedStyle(() => ({ transform: [{ rotate: `${-0.7 * angle.value}deg` }] }));

  return (
    <View>
      <Animated.View style={[styles.top, { height }, stay]}>
        <Tint from={tint} />
        <GestureDetector gesture={flick}>
          <Animated.View
            style={[
              styles.jewel,
              { width: size, height: size, left: (width - size) / 2, top: page * CENTRE - size / 2 },
              arrive,
            ]}
          >
            <View
              style={StyleSheet.absoluteFill}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              <Image source={pictures?.plate} style={StyleSheet.absoluteFill} transition={300} />
              {pictures?.inner ? (
                <Animated.View style={[StyleSheet.absoluteFill, inner]}>
                  <Image source={pictures.inner} style={StyleSheet.absoluteFill} transition={300} />
                </Animated.View>
              ) : null}
              {pictures?.outer ? (
                <Animated.View style={[StyleSheet.absoluteFill, outer]}>
                  <Image source={pictures.outer} style={StyleSheet.absoluteFill} transition={300} />
                </Animated.View>
              ) : null}
            </View>
            {below ? null : <View style={styles.core}>{children}</View>}
          </Animated.View>
        </GestureDetector>
      </Animated.View>
      {below ? <View style={styles.below}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { overflow: "hidden" },
  jewel: { position: "absolute" },
  core: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  below: { alignItems: "center", paddingHorizontal: space[4], paddingBottom: space[6] },
});
