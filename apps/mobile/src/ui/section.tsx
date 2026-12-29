import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { space } from "../theme";
import { Txt } from "./txt";

export type SectionProps = {
  title: string;
  right?: ReactNode;
  children: ReactNode;
};

export function Section({ title, right, children }: SectionProps) {
  return (
    <View>
      <View style={styles.head}>
        <Txt variant="heading" accessibilityRole="header" style={styles.title}>
          {title}
        </Txt>
        {right}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  head: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[3],
    marginBottom: space[3],
  },
  title: { flexShrink: 1 },
});
