import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { radius, space, useTheme } from "../theme";

export type CardProps = {
  children: ReactNode;
};

export function Card({ children }: CardProps) {
  const { color } = useTheme();
  return <View style={[styles.card, { backgroundColor: color.bg, borderColor: color.border }]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.card, padding: space[4] },
});
