import { StyleSheet, View } from "react-native";
import Svg, { Line } from "react-native-svg";

import { useTheme } from "../theme";

/** Between facts that belong together. Android draws no dashed border on one side alone. */
export function DashedLine() {
  const { color } = useTheme();
  return (
    <View style={styles.line} pointerEvents="none">
      <Svg width="100%" height={1} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Line x1="0" y1="0.5" x2="100%" y2="0.5" stroke={color.dash} strokeWidth={1} strokeDasharray="4 3" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ line: { height: 1, alignSelf: "stretch" } });
