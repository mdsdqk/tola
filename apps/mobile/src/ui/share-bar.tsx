import { StyleSheet, View } from "react-native";

import { type ColorValue, resolveColor, space, useTheme } from "../theme";

export type SharePart = {
  key: string;
  share: number;
  color: ColorValue;
  /** Steps back while another part is chosen. */
  faded?: boolean;
};

export type ShareBarProps = {
  parts: SharePart[];
};

export function ShareBar({ parts }: ShareBarProps) {
  const theme = useTheme();
  return (
    <View style={styles.bar} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {parts
        .filter((part) => part.share > 0)
        .map((part) => (
          <View key={part.key} style={{ flex: part.share, borderRadius: 2, opacity: part.faded ? 0.25 : 1, backgroundColor: resolveColor(theme.color, part.color) }} />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", gap: 3, height: 12, marginBottom: space[1] },
});
