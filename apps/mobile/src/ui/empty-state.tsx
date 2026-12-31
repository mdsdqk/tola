import { StyleSheet, View } from "react-native";

import { space } from "../theme";
import { Button } from "./button";
import { Txt } from "./txt";

export type EmptyStateProps = {
  title: string;
  body?: string;
  action?: { title: string; onPress: () => void };
};

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <View style={styles.empty}>
      <Txt variant="heading" accessibilityRole="header" style={styles.centre}>
        {title}
      </Txt>
      {body ? (
        <Txt color="textMuted" style={styles.centre}>
          {body}
        </Txt>
      ) : null}
      {action ? <Button title={action.title} variant="primary" onPress={action.onPress} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: "center", gap: space[3], paddingHorizontal: space[4], paddingVertical: 48 },
  centre: { textAlign: "center" },
});
