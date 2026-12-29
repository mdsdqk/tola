import type { ReactNode } from "react";
import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";

import { type ColorValue, resolveColor, useTheme } from "../theme";
import type { Form } from "./form";

// The board's EMBLEM drawings with their numbers worked out.
const EMBLEMS: Record<Form, ReactNode> = {
  necklace: (
    <>
      <Circle cx={52.6} cy={15.4} r={1.7} />
      <Circle cx={51.8} cy={19.7} r={1.7} />
      <Circle cx={50.5} cy={23.8} r={1.7} />
      <Circle cx={48.7} cy={27.5} r={1.7} />
      <Circle cx={46.6} cy={30.9} r={1.7} />
      <Circle cx={44.1} cy={33.7} r={1.7} />
      <Circle cx={41.3} cy={36} r={2.3} />
      <Circle cx={38.3} cy={37.6} r={2.3} />
      <Circle cx={35.2} cy={38.7} r={2.3} />
      <Circle cx={28.8} cy={38.7} r={2.3} />
      <Circle cx={25.7} cy={37.6} r={2.3} />
      <Circle cx={22.7} cy={36} r={2.3} />
      <Circle cx={19.9} cy={33.7} r={1.7} />
      <Circle cx={17.4} cy={30.9} r={1.7} />
      <Circle cx={15.3} cy={27.5} r={1.7} />
      <Circle cx={13.5} cy={23.8} r={1.7} />
      <Circle cx={12.2} cy={19.7} r={1.7} />
      <Circle cx={11.4} cy={15.4} r={1.7} />
      <Path d="M32 41.500v3M32 44.500l5 6-5 8-5-8ZM27 50.500h10" />
    </>
  ),
  bangle: (
    <>
      <Ellipse cx={32} cy={25} rx={25} ry={12} />
      <Ellipse cx={32} cy={25} rx={20} ry={8.5} />
      <Path d="M7 25v13c0 6.600 11.200 12 25 12s25-5.400 25-12V25" />
      <Circle cx={13} cy={38.8} r={2} />
      <Circle cx={22} cy={41} r={2} />
      <Circle cx={32} cy={43.5} r={2} />
      <Circle cx={42} cy={41} r={2} />
      <Circle cx={51} cy={38.8} r={2} />
    </>
  ),
  chain: (
    <>
      <Ellipse cx={52} cy={14.4} rx={4.6} ry={2.5} transform="rotate(91.9 52 14.4)" />
      <Ellipse cx={51} cy={23.7} rx={4.6} ry={2.5} transform="rotate(99.7 51 23.7)" />
      <Ellipse cx={48.9} cy={32.4} rx={4.6} ry={2.5} transform="rotate(108.5 48.9 32.4)" />
      <Ellipse cx={45.7} cy={39.7} rx={4.6} ry={2.5} transform="rotate(119.3 45.7 39.7)" />
      <Ellipse cx={41.6} cy={45.3} rx={4.6} ry={2.5} transform="rotate(133.8 41.6 45.3)" />
      <Ellipse cx={37} cy={48.8} rx={4.6} ry={2.5} transform="rotate(154 37 48.8)" />
      <Ellipse cx={32} cy={50} rx={4.6} ry={2.5} transform="rotate(180 32 50)" />
      <Ellipse cx={27} cy={48.8} rx={4.6} ry={2.5} transform="rotate(-154 27 48.8)" />
      <Ellipse cx={22.4} cy={45.3} rx={4.6} ry={2.5} transform="rotate(-133.8 22.4 45.3)" />
      <Ellipse cx={18.3} cy={39.7} rx={4.6} ry={2.5} transform="rotate(-119.3 18.3 39.7)" />
      <Ellipse cx={15.1} cy={32.4} rx={4.6} ry={2.5} transform="rotate(-108.5 15.1 32.4)" />
      <Ellipse cx={13} cy={23.7} rx={4.6} ry={2.5} transform="rotate(-99.7 13 23.7)" />
      <Ellipse cx={12} cy={14.4} rx={4.6} ry={2.5} transform="rotate(-91.9 12 14.4)" />
    </>
  ),
  earrings: (
    <>
      <Circle cx={19} cy={11} r={3} />
      <Path d="M19 14v7M10 36a9 14 0 0 1 18 0ZM8 36h22" />
      <Circle cx={11} cy={41} r={1.7} />
      <Circle cx={15} cy={41} r={1.7} />
      <Circle cx={19} cy={42.5} r={1.7} />
      <Circle cx={23} cy={41} r={1.7} />
      <Circle cx={27} cy={41} r={1.7} />
      <Path d="M19 45v5" />
      <Circle cx={45} cy={11} r={3} />
      <Path d="M45 14v7M36 36a9 14 0 0 1 18 0ZM34 36h22" />
      <Circle cx={37} cy={41} r={1.7} />
      <Circle cx={41} cy={41} r={1.7} />
      <Circle cx={45} cy={42.5} r={1.7} />
      <Circle cx={49} cy={41} r={1.7} />
      <Circle cx={53} cy={41} r={1.7} />
      <Path d="M45 45v5" />
    </>
  ),
  ring: (
    <>
      <Circle cx={32} cy={42} r={17} />
      <Circle cx={32} cy={42} r={13} />
      <Path d="M25 7h14l6 6.500L32 26 19 13.500ZM19 13.500h26M27.500 13.500 32 26l4.500-12.500L32 7Z" />
    </>
  ),
  coin: (
    <>
      <Circle cx={32} cy={32} r={26} />
      <Circle cx={32} cy={32} r={20} />
      <Path d="M32 31c-4-5-4-9 0-14 4 5 4 9 0 14Z" transform="rotate(0 32 32)" />
      <Path d="M32 31c-4-5-4-9 0-14 4 5 4 9 0 14Z" transform="rotate(45 32 32)" />
      <Path d="M32 31c-4-5-4-9 0-14 4 5 4 9 0 14Z" transform="rotate(90 32 32)" />
      <Path d="M32 31c-4-5-4-9 0-14 4 5 4 9 0 14Z" transform="rotate(135 32 32)" />
      <Path d="M32 31c-4-5-4-9 0-14 4 5 4 9 0 14Z" transform="rotate(180 32 32)" />
      <Path d="M32 31c-4-5-4-9 0-14 4 5 4 9 0 14Z" transform="rotate(225 32 32)" />
      <Path d="M32 31c-4-5-4-9 0-14 4 5 4 9 0 14Z" transform="rotate(270 32 32)" />
      <Path d="M32 31c-4-5-4-9 0-14 4 5 4 9 0 14Z" transform="rotate(315 32 32)" />
    </>
  ),
  bar: <Path d="M20 21h27l10 23H7ZM20 21l4 6h19l4-6M24 27l-6 13h31l-6-13M18 40 7 44M49 40l8 4M29 33.500h9" />,
  digital: (
    <>
      <Rect x={17} y={6} width={30} height={52} rx={5} />
      <Path d="M28 10.500h8" />
      <Circle cx={32} cy={31} r={9.5} />
      <Circle cx={32} cy={31} r={6.5} />
      <Path d="M26 49h12" />
    </>
  ),
  sgb: (
    <>
      <Path d="M8 12h48v33H49M39 45H8V12" />
      <Path d="M12 16h40v25h-3M39 41H12V16" />
      <Path d="M19 23h26M19 28h26M19 33h14" />
      <Circle cx={44} cy={42} r={6.5} />
      <Circle cx={44} cy={42} r={3.5} />
      <Path d="M40 47.500V58l4-3 4 3V47.500" />
    </>
  ),
  manual: (
    <>
      <Path d="M9 54h46M14 54V38h8v16M28 54V28h8v26M42 54V16h8v38" />
      <Path d="M12 28 26 17l8 2L48 8" />
    </>
  ),
  jewellery: <Path d="M20 14h24l12 14-24 26L8 28ZM8 28h48M20 14l4 14 8 26 8-26 4-14M24 28l8-14 8 14" />,
};

export type EmblemProps = {
  form: Form;
  size?: number;
  color?: ColorValue;
};

// The line stays this many points wide at any size.
const LINE = 1.08;

export function Emblem({ form, size = 32, color = "text" }: EmblemProps) {
  const theme = useTheme();
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke={resolveColor(theme.color, color)}
      strokeWidth={(LINE * 64) / size}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {EMBLEMS[form]}
    </Svg>
  );
}
