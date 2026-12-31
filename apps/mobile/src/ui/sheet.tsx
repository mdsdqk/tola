import { type ReactNode, useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { GestureDetector, GestureHandlerRootView, usePanGesture } from "react-native-gesture-handler";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaFrame, useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { EASE_OUT, radius, space, useTheme } from "../theme";
import { Button } from "./button";
import { Txt } from "./txt";

export type SheetProps = {
  title: string;
  /** Called once it has gone. Unmount it then. */
  onClose: () => void;
  /** A function gets `close`, for a choice that also closes the sheet. */
  children: ReactNode | ((close: () => void) => ReactNode);
};

const OPEN_MS = 380;
const CLOSE_MS = 220;
const FAR_ENOUGH = 90;
const FAST_ENOUGH = 700;
const SIDEWAYS: [number, number] = [-24, 24];

/**
 * As tall as its content, closed by dragging it down, a tap outside, Back or Close.
 * The system's own form sheet has no height on Android when its content sets it.
 */
export function Sheet({ title, onClose, children }: SheetProps) {
  const { color } = useTheme();
  const { bottom } = useSafeAreaInsets();
  // On some Android versions the window's own height, and so a Modal's, leaves out the system bars.
  const { height } = useSafeAreaFrame();
  const [room, setRoom] = useState(0);
  const [content, setContent] = useState(0);
  // Content that scrolls needs the drag itself, so only the title can pull that sheet down.
  const scrolls = content > room + 1;

  const away = useSharedValue(height);
  const dim = useSharedValue(0);

  useEffect(() => {
    away.value = withTiming(0, { duration: OPEN_MS, easing: Easing.bezier(...EASE_OUT) });
    dim.value = withTiming(1, { duration: OPEN_MS });
  }, [away, dim]);

  function leave() {
    "worklet";
    dim.value = withTiming(0, { duration: CLOSE_MS });
    away.value = withTiming(height, { duration: CLOSE_MS, easing: Easing.in(Easing.quad) }, (finished) => {
      if (finished) scheduleOnRN(onClose);
    });
  }

  function follow(event: { translationY: number }) {
    "worklet";
    away.value = Math.max(0, event.translationY);
  }
  function release(event: { translationY: number; velocityY: number }) {
    "worklet";
    if (event.translationY > FAR_ENOUGH || event.velocityY > FAST_ENOUGH) leave();
    else away.value = withTiming(0, { duration: CLOSE_MS });
  }
  // Written out twice: the worklets plugin can't read a spread here.
  const whole = usePanGesture({
    activeOffsetY: 8,
    failOffsetX: SIDEWAYS,
    enabled: !scrolls,
    onUpdate: follow,
    onDeactivate: release,
  });
  const top = usePanGesture({
    activeOffsetY: 8,
    failOffsetX: SIDEWAYS,
    enabled: scrolls,
    onUpdate: follow,
    onDeactivate: release,
  });

  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: away.value }] }));
  const veil = useAnimatedStyle(() => ({ opacity: dim.value }));

  return (
    <Modal visible transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={leave}>
      <GestureHandlerRootView style={[styles.stage, { minHeight: height }]}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: color.scrim }, veil]}>
          <Pressable style={styles.stage} onPress={leave} accessible={false} />
        </Animated.View>
        <GestureDetector gesture={whole}>
          <Animated.View
            accessibilityViewIsModal
            style={[styles.panel, { backgroundColor: color.bg, maxHeight: height * 0.88 }, panel]}
          >
            <GestureDetector gesture={top}>
              <View style={styles.head} collapsable={false}>
                <View style={[styles.grip, { backgroundColor: color.border }]} />
                <View style={styles.titles}>
                  <Txt variant="heading" accessibilityRole="header" style={styles.title}>
                    {title}
                  </Txt>
                  <Button title="Close" variant="ghost" flush="right" onPress={leave} />
                </View>
              </View>
            </GestureDetector>
            <ScrollView
              onLayout={(event) => setRoom(event.nativeEvent.layout.height)}
              onContentSizeChange={(_width, size) => setContent(size)}
              contentContainerStyle={[styles.content, { paddingBottom: bottom + space[5] }]}
              keyboardShouldPersistTaps="handled"
            >
              {typeof children === "function" ? children(leave) : children}
            </ScrollView>
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, justifyContent: "flex-end" },
  panel: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
  },
  head: { paddingHorizontal: space[4], paddingTop: 9 },
  grip: { width: 40, height: 4, borderRadius: 2, alignSelf: "center" },
  titles: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[3], paddingTop: space[2] },
  title: { flexShrink: 1 },
  content: { paddingHorizontal: space[4] },
});
