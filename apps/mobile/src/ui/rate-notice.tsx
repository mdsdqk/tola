import { Pressable, StyleSheet, View } from "react-native";

import { fonts, radius, space, useTheme } from "../theme";
import { Button } from "./button";
import { Txt } from "./txt";

export type RateNoticeProps = {
  title: string;
  body: string;
  /** Opens the rate, when there is one to see. */
  more?: { title: string; onPress: () => void };
  busy: boolean;
  onRetry: () => void;
};

/** In place of the rate, when it's old or missing. */
export function RateNotice({ title, body, more, busy, onRetry }: RateNoticeProps) {
  const { color } = useTheme();
  const text = (
    <>
      <Txt style={styles.title}>{title}</Txt>
      <Txt variant="small" color="rateText">
        {body}
        {more ? <Txt variant="small" color="rateText" style={styles.link}>{` ${more.title}`}</Txt> : null}
      </Txt>
    </>
  );
  return (
    <View style={[styles.notice, { backgroundColor: color.notice }]}>
      {more ? (
        <Pressable
          onPress={more.onPress}
          accessibilityRole="button"
          style={({ pressed }) => [styles.text, pressed && styles.pressed]}
        >
          {text}
        </Pressable>
      ) : (
        <View accessible style={styles.text}>
          {text}
        </View>
      )}
      <Button title="Try again" busyTitle="Checking…" busy={busy} onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: space[3],
    padding: 14,
    borderRadius: radius.card,
  },
  text: { minHeight: 48, flexGrow: 1, flexShrink: 1, flexBasis: 190, justifyContent: "center" },
  title: { fontFamily: fonts.semibold },
  link: { textDecorationLine: "underline" },
  pressed: { opacity: 0.6 },
});
