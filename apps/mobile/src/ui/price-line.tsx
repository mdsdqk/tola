import { useState } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { type ColorValue, resolveColor, useTheme } from "../theme";
import { linePath } from "./line-path";

export type PriceLineProps = {
  values: number[];
  height: number;
  color: ColorValue;
  strokeWidth?: number;
};

/** Evenly spaced values as a line. The words beside it say what matters, so it isn't read out. */
export function PriceLine({ values, height, color, strokeWidth = 2 }: PriceLineProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const low = Math.min(...values);
  const range = Math.max(...values) - low;
  const inside = height - strokeWidth * 2;
  const points = values.map((value, index) => ({
    x: strokeWidth + (index / Math.max(1, values.length - 1)) * (width - strokeWidth * 2),
    y: strokeWidth + (range === 0 ? inside / 2 : inside - ((value - low) / range) * inside),
  }));
  return (
    <View
      style={{ height, alignSelf: "stretch" }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {width > 0 ? (
        <Svg width={width} height={height}>
          <Path
            d={linePath(points)}
            fill="none"
            stroke={resolveColor(theme.color, color)}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </Svg>
      ) : null}
    </View>
  );
}
