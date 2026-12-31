import { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

import { feel } from "../lib/feel";
import { type ColorValue, EASE_OUT, resolveColor, useTheme } from "../theme";
import { linePath } from "./line-path";
import { Txt } from "./txt";

export type ChartPoint = {
  /** Any steady measure of time, such as a count of days. */
  at: number;
  value: number;
};

export type ValueChartProps = {
  points: ChartPoint[];
  dots: ChartPoint[];
  color: ColorValue;
  hint: string;
  /** Left, middle and right. */
  axis: [string, string, string];
  /** What a point says when a finger is on it: "₹1,20,400" and "in Mar 2014". */
  describe: (index: number) => { figure: string; when: string };
  /** The whole line in a sentence, for a screen reader. */
  summary: string;
};

const HEIGHT = 190;
const ABOVE = 13;
const BELOW = 12;
const DOT = 9;
const EDGE = 5;

export function ValueChart({ points, dots, color, hint, axis, describe, summary }: ValueChartProps) {
  const theme = useTheme();
  const hue = resolveColor(theme.color, color);
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const { places, line, dotPlaces } = useMemo(() => {
    const first = points[0]?.at ?? 0;
    const span = Math.max(1, (points[points.length - 1]?.at ?? 0) - first);
    const top = Math.max(1, ...points.map((point) => point.value));
    const place = ({ at, value }: ChartPoint) => ({
      x: ((at - first) / span) * width,
      y: ABOVE + (1 - value / top) * (HEIGHT - ABOVE - BELOW),
    });
    const all = points.map(place);
    return { places: all, line: linePath(all), dotPlaces: dots.map(place) };
  }, [points, dots, width]);

  // A new line has other points, so a picked one means nothing any more.
  useEffect(() => setPicked(null), [points]);

  const drawn = useSharedValue(0);
  useEffect(() => {
    if (width === 0) return;
    drawn.value = 0;
    drawn.value = withTiming(1, { duration: 1100, easing: Easing.bezier(...EASE_OUT) });
  }, [drawn, points, width]);
  const reveal = useAnimatedStyle(() => ({ width: drawn.value * (width + EDGE * 2) }));

  function pick(x: number) {
    let nearest = 0;
    for (const [index, place] of places.entries()) {
      if (Math.abs(place.x - x) < Math.abs((places[nearest]?.x ?? 0) - x)) nearest = index;
    }
    if (nearest !== picked) {
      feel.choose();
      setPicked(nearest);
    }
  }

  const slide = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-6, 6],
    failOffsetY: [-12, 12],
    onActivate: (event) => pick(event.x - EDGE),
    onUpdate: (event) => pick(event.x - EDGE),
  });
  const tap = useTapGesture({ runOnJS: true, onDeactivate: (event) => pick(event.x - EDGE) });

  const said = picked === null ? null : describe(picked);
  const cursor = picked === null ? undefined : places[picked];
  const last = places[places.length - 1];

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={summary}>
      <View style={styles.words}>
        {said ? (
          <>
            <Txt variant="heading">{said.figure}</Txt>
            <Txt color="textMuted">{said.when}</Txt>
          </>
        ) : (
          <Txt color="textMuted" style={styles.hint}>
            {hint}
          </Txt>
        )}
      </View>
      <GestureDetector gesture={slide}>
        <View style={styles.touch} collapsable={false}>
          <GestureDetector gesture={tap}>
            <View style={styles.plot} collapsable={false}>
              <View style={StyleSheet.absoluteFill} onLayout={(event) => setWidth(event.nativeEvent.layout.width - EDGE * 2)} />
              {width > 0 ? (
                <Animated.View style={[styles.clip, reveal]}>
                  <Svg width={width + EDGE * 2} height={HEIGHT} viewBox={`${-EDGE} 0 ${width + EDGE * 2} ${HEIGHT}`}>
                    <Defs>
                      <LinearGradient id="under" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={hue} stopOpacity={0.34} />
                        <Stop offset="1" stopColor={hue} stopOpacity={0} />
                      </LinearGradient>
                    </Defs>
                    <Path d={`${line}L${width} ${HEIGHT}L0 ${HEIGHT}Z`} fill="url(#under)" />
                    <Path d={line} fill="none" stroke={hue} strokeWidth={2.6} strokeLinejoin="round" />
                    {cursor ? (
                      <Path d={`M${cursor.x} 0V${HEIGHT}`} stroke={theme.color.text} strokeWidth={1} />
                    ) : null}
                  </Svg>
                  {dotPlaces.map(({ x, y }, index) => (
                    <View
                      key={index}
                      style={[
                        styles.dot,
                        { left: x + EDGE - DOT / 2, top: y - DOT / 2, borderColor: hue, backgroundColor: theme.color.bg },
                      ]}
                    />
                  ))}
                  {last ? (
                    <View style={[styles.dot, { left: last.x + EDGE - DOT / 2, top: last.y - DOT / 2, borderColor: hue, backgroundColor: hue }]} />
                  ) : null}
                </Animated.View>
              ) : null}
            </View>
          </GestureDetector>
        </View>
      </GestureDetector>
      <View style={styles.axis}>
        {axis.map((label, index) => (
          <Txt key={index} variant="label" color="textMuted" maxFontSizeMultiplier={1.4}>
            {label}
          </Txt>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  words: { minHeight: 38, flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 7, marginTop: 8 },
  hint: { fontSize: 16 },
  touch: { marginTop: 10 },
  plot: { height: HEIGHT },
  clip: { height: HEIGHT, overflow: "hidden" },
  dot: { position: "absolute", width: DOT, height: DOT, borderRadius: DOT / 2, borderWidth: 2 },
  axis: { flexDirection: "row", justifyContent: "space-between", marginTop: 6, marginBottom: 14 },
});
