import { StyleSheet, View } from "react-native";

import { type ColorValue, radius, resolveColor, useTheme } from "../theme";

export type DotProps = {
  color: ColorValue;
};

export function Dot({ color }: DotProps) {
  const theme = useTheme();
  return <View style={[styles.dot, { backgroundColor: resolveColor(theme.color, color) }]} />;
}

const styles = StyleSheet.create({
  dot: { width: 10, height: 10, borderRadius: radius.round },
});
