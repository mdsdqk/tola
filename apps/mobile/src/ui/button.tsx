import { Pressable, StyleSheet } from "react-native";

import { type ColorToken, fonts, radius, space, useTheme } from "../theme";
import { Icon, type IconName } from "./icon";
import { Txt } from "./txt";

export type ButtonVariant = "primary" | "outline" | "ghost" | "ghostDanger";

export type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  busy?: boolean;
  busyTitle?: string;
  disabled?: boolean;
  /** Its words line up with the page's edge. */
  flush?: "left" | "right";
  /** Only when the title alone says too little. */
  accessibilityLabel?: string;
};

const INK: Record<ButtonVariant, ColorToken> = {
  primary: "onAccent",
  outline: "text",
  ghost: "text",
  ghostDanger: "negative",
};

export function Button({
  title,
  onPress,
  variant = "outline",
  icon,
  busy = false,
  busyTitle,
  disabled = false,
  flush,
  accessibilityLabel,
}: ButtonProps) {
  const { color } = useTheme();
  const blocked = disabled || busy;
  const solid = variant === "primary";
  const bare = variant === "ghost" || variant === "ghostDanger";

  return (
    <Pressable
      onPress={onPress}
      disabled={blocked}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: blocked, busy }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: solid
            ? pressed
              ? color.accentStrong
              : color.accent
            : bare
              ? "transparent"
              : pressed
                ? color.pressed
                : color.bg,
          borderColor: solid ? color.accent : bare ? "transparent" : color.fieldBorder,
        },
        flush === "left" && styles.flushLeft,
        flush === "right" && styles.flushRight,
        bare && pressed && styles.pressed,
        blocked && styles.blocked,
      ]}
    >
      {icon ? <Icon name={icon} color={INK[variant]} /> : null}
      <Txt variant="small" color={INK[variant]} style={[styles.title, flush === "left" && styles.titleLeft]}>
        {busy ? (busyTitle ?? title) : title}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: space[2],
    paddingHorizontal: 18,
    paddingVertical: space[2],
    borderWidth: 1,
    borderRadius: radius.control,
  },
  flushLeft: { paddingLeft: 0, borderLeftWidth: 0, alignSelf: "flex-start" },
  flushRight: { paddingRight: 0, borderRightWidth: 0 },
  title: { fontFamily: fonts.semibold, fontSize: 16, textAlign: "center", flexShrink: 1 },
  titleLeft: { textAlign: "left" },
  pressed: { opacity: 0.6 },
  blocked: { opacity: 0.5 },
});
