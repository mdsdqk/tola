import type { ReactNode } from "react";
import Svg, { Circle, Path } from "react-native-svg";

import { type ColorValue, resolveColor, useTheme } from "../theme";

const ICONS = {
  home: <Path d="M4 11 12 4l8 7v9h-5.500v-5.500h-5V20H4Z" />,
  list: <Path d="M4 5h5v5H4ZM4 14h5v5H4ZM12.500 7.500H20M12.500 16.500H20" />,
  gear: (
    <>
      <Path d="M4 7h9M18 7h2M4 17h2M11 17h9" />
      <Circle cx={15.5} cy={7} r={2.5} />
      <Circle cx={8.5} cy={17} r={2.5} />
    </>
  ),
  search: (
    <>
      <Circle cx={10.5} cy={10.5} r={6} />
      <Path d="m15 15 5 5" />
    </>
  ),
  info: (
    <>
      <Circle cx={12} cy={12} r={8.5} />
      <Path d="M12 11v5.500M12 7.600v.1" />
    </>
  ),
  plus: <Path d="M12 5v14M5 12h14" />,
  rise: <Path d="M12 19V5M6 11l6-6 6 6" />,
  fall: <Path d="M12 5v14M6 13l6 6 6-6" />,
  back: <Path d="m14.500 6-6 6 6 6" />,
  next: <Path d="m9.500 6 6 6-6 6" />,
  down: <Path d="m7 10 5 5 5-5" />,
  file: <Path d="M6 3.500h8l4 4v13H6ZM14 3.500v4h4M9 12h6M9 16h6" />,
  close: <Path d="m7 7 10 10M17 7 7 17" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorValue;
  strokeWidth?: number;
};

export function Icon({ name, size = 24, color = "text", strokeWidth = 1.5 }: IconProps) {
  const theme = useTheme();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={resolveColor(theme.color, color)}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {ICONS[name]}
    </Svg>
  );
}
