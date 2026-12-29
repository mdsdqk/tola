import { StyleSheet, View } from "react-native";

import { fonts, radius, space, useTheme } from "../theme";
import { Txt } from "./txt";

export type BadgeProps = {
  text: string;
  tone?: "neutral" | "sold";
};

export function Badge({ text, tone = "neutral" }: BadgeProps) {
  const { color } = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: color.surface2 }]}>
      <Txt variant="caption" color={tone === "sold" ? "negative" : "textMuted"} style={styles.text}>
        {text}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: "flex-start", paddingHorizontal: space[2], paddingVertical: 2, borderRadius: radius.sm },
  text: { fontFamily: fonts.semibold },
});
