import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "../theme";

export type RowsProps = {
  children: ReactNode;
  /** Off for a second list that continues the one above. */
  topRule?: boolean;
};

export function Rows({ children, topRule = true }: RowsProps) {
  const { color } = useTheme();
  return <View style={topRule && [styles.ruled, { borderTopColor: color.border }]}>{children}</View>;
}

const styles = StyleSheet.create({
  ruled: { borderTopWidth: 1 },
});
