import { Pressable, StyleSheet } from "react-native";

import { type ColorToken, fonts, radius, space, useTheme } from "../theme";
import { Icon, type IconName } from "./icon";
import { Txt } from "./txt";

export type ButtonVariant = "primary" | "outline" | "ghost" | "danger" | "ghostDanger";

export type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  busy?: boolean;
  busyTitle?: string;
  disabled?: boolean;
  /** Only when the title alone says too little. */
  accessibilityLabel?: string;
};

const INK: Record<ButtonVariant, ColorToken> = {
  primary: "onAccent",
  outline: "text",
  ghost: "text",
  danger: "negative",
  ghostDanger: "negative",
};

export function Button({ title, onPress, variant = "outline", icon, busy = false, busyTitle, disabled = false, accessibilityLabel }: ButtonProps) {
  const { color } = useTheme();
  const blocked = disabled || busy;
  const solid = variant === "primary";
  const bare = variant === "ghost" || variant === "ghostDanger";
  const label = busy ? (busyTitle ?? title) : title;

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
          backgroundColor: solid ? color.accent : pressed ? color.surface2 : bare ? "transparent" : color.surface,
          borderColor: solid ? color.accent : bare ? "transparent" : color.buttonBorder,
        },
        solid && pressed && styles.pressed,
        blocked && styles.blocked,
      ]}
    >
      {icon ? <Icon name={icon} color={INK[variant]} /> : null}
      <Txt variant="small" color={INK[variant]} style={styles.title}>
        {label}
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
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderWidth: 1,
    borderRadius: radius.sm,
  },
  title: { fontFamily: fonts.semibold, textAlign: "center", flexShrink: 1 },
  pressed: { opacity: 0.8 },
  blocked: { opacity: 0.5 },
});
