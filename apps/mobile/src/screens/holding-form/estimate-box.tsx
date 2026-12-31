import { StyleSheet, View } from "react-native";

import { radius, useTheme } from "@/theme";
import { Txt } from "@/ui";

import type { EstimateText } from "./estimate";

export function EstimateBox({ lead, figure, note }: EstimateText) {
  const { color } = useTheme();
  return (
    <View accessible accessibilityLiveRegion="polite" style={[styles.box, { backgroundColor: color.accentSoft }]}>
      {lead ? <Txt variant="small">{lead}</Txt> : null}
      {figure ? <Txt variant="heading">{figure}</Txt> : null}
      <Txt variant="small">{note}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: 14, borderRadius: radius.control },
});
