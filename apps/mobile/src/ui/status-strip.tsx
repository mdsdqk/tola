import { useState } from "react";
import { type NativeScrollEvent, type NativeSyntheticEvent, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "../theme";

/** A page whose colour runs up behind the clock. Once it scrolls, the words would run into the clock too. */
export function useStatusStrip() {
  const { top } = useSafeAreaInsets();
  const [under, setUnder] = useState(false);
  return {
    under,
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => setUnder(event.nativeEvent.contentOffset.y > top / 3),
  };
}

export type StatusStripProps = { shown: boolean };

export function StatusStrip({ shown }: StatusStripProps) {
  const { color } = useTheme();
  const { top } = useSafeAreaInsets();
  if (!shown) return null;
  return <View pointerEvents="none" style={[styles.strip, { height: top, backgroundColor: color.bg }]} />;
}

const styles = StyleSheet.create({
  strip: { position: "absolute", top: 0, left: 0, right: 0 },
});
