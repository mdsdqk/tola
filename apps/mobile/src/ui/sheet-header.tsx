import { StyleSheet, View } from "react-native";

import { space } from "../theme";
import { Button } from "./button";
import { Txt } from "./txt";

export type SheetHeaderProps = {
  title: string;
  onClose: () => void;
  closeTitle?: string;
};

export function SheetHeader({ title, onClose, closeTitle = "Close" }: SheetHeaderProps) {
  return (
    <View style={styles.header}>
      <Txt variant="heading" accessibilityRole="header" style={styles.title}>
        {title}
      </Txt>
      <Button title={closeTitle} onPress={onClose} variant="ghost" flush="right" />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[3],
    paddingHorizontal: space[4],
    paddingTop: space[2],
  },
  title: { flexShrink: 1 },
});
