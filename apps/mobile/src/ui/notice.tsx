import { StyleSheet, View } from "react-native";

import { radius, space, useTheme } from "../theme";
import { Button } from "./button";
import { Txt } from "./txt";

export type NoticeProps = {
  title: string;
  body?: string;
  action?: { title: string; onPress: () => void };
  tone: "warning" | "error";
};

export function Notice({ title, body, action, tone }: NoticeProps) {
  const { color } = useTheme();
  const error = tone === "error";
  const ink = error ? "negative" : "warningText";

  return (
    <View style={[styles.notice, { backgroundColor: error ? color.negativeBg : color.warningBg }]}>
      <View
        style={styles.text}
        accessible
        accessibilityRole={error ? "alert" : undefined}
        accessibilityLiveRegion="polite"
      >
        <Txt variant="small" color={ink}>
          {title}
        </Txt>
        {body ? <Txt color={ink}>{body}</Txt> : null}
      </View>
      {action ? <Button title={action.title} onPress={action.onPress} variant={error ? "outline" : "primary"} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: space[3],
    paddingHorizontal: space[4],
    paddingVertical: space[3],
    borderRadius: radius.sm,
  },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 160 },
});
