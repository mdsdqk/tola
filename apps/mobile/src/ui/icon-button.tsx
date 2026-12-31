import { Pressable, StyleSheet } from "react-native";

import { type ColorValue, radius, useTheme } from "../theme";
import { Icon, type IconName } from "./icon";

export type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: ColorValue;
};

export function IconButton({ icon, label, onPress, color }: IconButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: theme.color.pressed }]}
    >
      <Icon name={icon} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center", borderRadius: radius.control },
});
