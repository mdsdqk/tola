import { useEffect, useSyncExternalStore } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { hideToast, toastStore } from "../lib/toast";
import { fonts, MAX_WIDTH, radius, space, useTheme } from "../theme";
import { Txt } from "./txt";

const SHOWN_MS = 2600;
const WITH_UNDO_MS = 6000;

/** Goes after the navigator, so that a message outlives the screen that sent it. */
export function Toast() {
  const { color } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const message = useSyncExternalStore(toastStore.subscribe, toastStore.get);

  useEffect(() => {
    if (!message) return;
    AccessibilityInfo.announceForAccessibility(message.undo ? `${message.text}. Undo is at the bottom.` : message.text);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let gone = false;
    const wait = (time: number) => {
      if (!gone) timer = setTimeout(() => hideToast(message.id), time);
    };
    // Someone finding the button by touch or by voice gets the longer time their phone is set to.
    const wanted = message.undo ? WITH_UNDO_MS : SHOWN_MS;
    AccessibilityInfo.getRecommendedTimeoutMillis(wanted).then(wait, () => wait(wanted));
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [message]);

  if (!message) return null;
  const { id, text, undo, raised } = message;
  return (
    <View style={[styles.place, { bottom: bottom + (raised ? 144 : 92) }]} pointerEvents="box-none">
      <Animated.View
        key={id}
        entering={FadeInDown.duration(260)}
        exiting={FadeOut.duration(160)}
        style={[styles.toast, { backgroundColor: color.accent }]}
      >
        <Txt color="onAccent" style={styles.text}>
          {text}
        </Txt>
        {undo ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              hideToast(id);
              undo();
            }}
            style={({ pressed }) => [styles.undo, pressed && styles.pressed]}
          >
            <Txt color="onAccent" style={styles.strong}>
              Undo
            </Txt>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  place: { position: "absolute", left: space[3], right: space[3], alignItems: "center" },
  toast: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingLeft: space[4],
    paddingRight: 6,
    borderRadius: radius.control,
  },
  text: { flex: 1, paddingVertical: space[2] },
  undo: { minHeight: 48, justifyContent: "center", paddingHorizontal: space[3] },
  strong: { fontFamily: fonts.semibold },
  pressed: { opacity: 0.6 },
});
