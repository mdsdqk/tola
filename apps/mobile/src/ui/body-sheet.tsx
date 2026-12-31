import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { MAX_WIDTH, radius, space, useTheme } from "../theme";

export type BodySheetProps = {
  children: ReactNode;
  minHeight?: number;
};

/** The white page that slides up over a tinted top. */
export function BodySheet({ children, minHeight }: BodySheetProps) {
  const { color } = useTheme();
  return (
    <View style={[styles.sheet, { backgroundColor: color.bg, minHeight }]}>
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    marginTop: -30,
    paddingTop: 20,
    paddingHorizontal: space[4],
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    // Upwards only, so that nothing shows below a page shorter than the screen.
    boxShadow: "0 -12px 14px -4px rgba(29, 42, 44, 0.09)",
  },
  inner: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
});
