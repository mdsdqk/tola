import * as Haptics from "expo-haptics";
import { AccessibilityInfo } from "react-native";

let calm = false;
AccessibilityInfo.isReduceMotionEnabled().then(
  (on) => (calm = on),
  () => undefined,
);
AccessibilityInfo.addEventListener("reduceMotionChanged", (on) => (calm = on));

/** A phone that can't vibrate says so by failing, which doesn't matter here. */
const quietly = (start: () => Promise<void>) => {
  if (!calm) start().catch(() => undefined);
};

/** Small vibrations. None with reduced motion. */
export const feel = {
  choose: () => quietly(() => Haptics.selectionAsync()),
  done: () => quietly(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  wrong: () => quietly(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
