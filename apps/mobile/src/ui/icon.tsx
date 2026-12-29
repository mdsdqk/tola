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
  filter: <Path d="M4 7h16M7 12h10M10 17h4" />,
  plus: <Path d="M12 5v14M5 12h14" />,
  back: <Path d="m14.500 6-6 6 6 6" />,
  next: <Path d="m9.500 6 6 6-6 6" />,
  down: <Path d="m6 9 6 6 6-6" />,
  file: <Path d="M6 3.500h8l4 4v13H6ZM14 3.500v4h4M9 12h6M9 16h6" />,
  erase: <Path d="M8.500 6H20v12H8.500L3.500 12ZM11.500 9.500l5 5M16.500 9.500l-5 5" />,
  close: <Path d="M6 6l12 12M18 6 6 18" />,
  check: <Path d="m5 12.500 4.500 4.500L19 7.500" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorValue;
};

export function Icon({ name, size = 24, color = "text" }: IconProps) {
  const theme = useTheme();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={resolveColor(theme.color, color)}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {ICONS[name]}
    </Svg>
  );
}
