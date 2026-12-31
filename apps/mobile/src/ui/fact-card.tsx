import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import { type ColorValue, LARGE_TEXT, radius, resolveColor, useTheme } from "../theme";
import type { Form } from "./form";
import { PiecePicture } from "./piece-picture";
import { Txt } from "./txt";

export type FactCardProps = {
  figure: string;
  text: string;
  /** The piece it's about, or a little more about a price. */
  small: string;
  tint: ColorValue;
  picture?: { form: Form; owner: number };
  width: number;
  onPress: () => void;
};

export function FactCard({ figure, text, small, tint, picture, width, onPress }: FactCardProps) {
  const theme = useTheme();
  const large = useWindowDimensions().fontScale >= LARGE_TEXT;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${figure}, ${text}. ${small}`}
      style={({ pressed }) => [
        styles.card,
        { width, backgroundColor: resolveColor(theme.color, tint) },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.text}>
        <Txt variant="title" numberOfLines={1} adjustsFontSizeToFit>
          {figure}
        </Txt>
        <Txt style={styles.line}>{text}</Txt>
        <Txt variant="small" numberOfLines={2} style={styles.small}>
          {small}
        </Txt>
      </View>
      {picture && !large ? (
        <View style={styles.picture}>
          <PiecePicture {...picture} size={138} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 150,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 18,
    paddingLeft: 18,
    borderRadius: radius.card,
    overflow: "hidden",
  },
  text: { flex: 1, paddingRight: 4 },
  line: { lineHeight: 22 },
  small: { marginTop: 6 },
  picture: { marginRight: -34 },
  pressed: { opacity: 0.85 },
});
