import { type ComponentRef, useEffect, useRef, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { arriveFrom } from "@/lib/travel";
import { type Form, PiecePicture } from "@/ui";

export type HeroPictureProps = {
  id: string;
  form: Form;
  owner: number;
};

const NARROW = 380;
const TRAVEL_MS = 620;

/** A piece's picture. It comes from the row that was tapped, and light passes over it once. */
export function HeroPicture({ id, form, owner }: HeroPictureProps) {
  const size = useWindowDimensions().width < NARROW ? 180 : 216;
  const calm = useReducedMotion();
  const spot = useRef<ComponentRef<typeof View>>(null);
  const [from] = useState(() => arriveFrom(id));
  const travels = from !== null && !calm;

  const away = useSharedValue({ x: 0, y: 0, scale: 1 });
  const left = useSharedValue(travels ? 1 : 0);
  const seen = useSharedValue(travels ? 0 : 1);
  const light = useSharedValue(0);

  useEffect(() => {
    if (!calm) light.value = withDelay(550, withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.quad) }));
  }, [light, calm]);

  function start() {
    if (!from || !travels || seen.value === 1) return;
    spot.current?.measureInWindow((x, y) => {
      away.value = {
        x: from.x + from.size / 2 - x - size / 2,
        y: from.y + from.size / 2 - y - size / 2,
        scale: from.size / size,
      };
      seen.value = 1;
      left.value = withTiming(0, { duration: TRAVEL_MS, easing: Easing.bezier(0.22, 0.9, 0.24, 1) });
    });
  }

  const travel = useAnimatedStyle(() => ({
    opacity: seen.value,
    transform: [
      { translateX: away.value.x * left.value },
      { translateY: away.value.y * left.value },
      { scale: 1 + (away.value.scale - 1) * left.value },
    ],
  }));
  const sheen = useAnimatedStyle(() => ({
    opacity: light.value > 0 && light.value < 1 ? 1 : 0,
    transform: [{ translateX: (light.value * 2 - 1) * size }],
  }));

  return (
    <View ref={spot} collapsable={false} onLayout={start} style={[styles.spot, { width: size, height: size }]}>
      <Animated.View style={[styles.picture, { borderRadius: size / 2 }, travel]}>
        <PiecePicture form={form} owner={owner} size={size} />
        <View style={[styles.glass, { borderRadius: size / 2 }]} pointerEvents="none">
          <Animated.View style={[StyleSheet.absoluteFill, sheen]}>
            <Svg width={size} height={size} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Defs>
                <LinearGradient id="sheen" x1="0.1" y1="0.3" x2="0.9" y2="0.7">
                  <Stop offset="0.38" stopColor="white" stopOpacity={0} />
                  <Stop offset="0.5" stopColor="white" stopOpacity={0.7} />
                  <Stop offset="0.62" stopColor="white" stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect width={size} height={size} fill="url(#sheen)" />
            </Svg>
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  spot: { zIndex: 1, marginBottom: 14 },
  picture: { boxShadow: "0 14px 22px rgba(38, 52, 47, 0.22)" },
  glass: { ...StyleSheet.absoluteFill, margin: 2, overflow: "hidden" },
});
