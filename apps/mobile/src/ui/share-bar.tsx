import { StyleSheet, View } from "react-native";

import { type ColorValue, resolveColor, space, useTheme } from "../theme";

export type SharePart = {
  key: string;
  share: number;
  color: ColorValue;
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
          <View key={part.key} style={{ flex: part.share, backgroundColor: resolveColor(theme.color, part.color) }} />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", gap: 2, height: 7, marginBottom: space[1] },
});
