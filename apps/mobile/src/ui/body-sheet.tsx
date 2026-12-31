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
    <View style={[styles.sheet, { backgroundColor: color.bg, shadowColor: color.text, minHeight }]}>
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
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 8,
  },
  inner: { width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" },
});
