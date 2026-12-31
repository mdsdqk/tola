import { useId } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { type ColorValue, resolveColor, useTheme } from "../theme";

export type TintProps = {
  from: ColorValue;
  to?: ColorValue;
  /** Fades to the right and not downwards. */
  across?: boolean;
};

/** Fills its parent with a colour that fades away. */
export function Tint({ from, to = "bg", across = false }: TintProps) {
  const theme = useTheme();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2={across ? "1" : "0"} y2={across ? "0" : "1"}>
            <Stop offset="0" stopColor={resolveColor(theme.color, from)} />
            <Stop offset="0.96" stopColor={resolveColor(theme.color, to)} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
