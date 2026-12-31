import { StyleSheet, View } from "react-native";

import { fonts, radius, space, useTheme } from "@/theme";
import { Sheet, Txt } from "@/ui";

import { type Block, explain, type Topic } from "./explain-text";

export type ExplainSheetProps = {
  topic: Topic;
  onClose: () => void;
};

/** What an i button opens. */
export function ExplainSheet({ topic, onClose }: ExplainSheetProps) {
  const { title, blocks } = explain(topic);
  return (
    <Sheet title={title} onClose={onClose}>
      <View style={styles.blocks}>
        {blocks.map((block, index) => (
          <Part key={index} block={block} />
        ))}
      </View>
    </Sheet>
  );
}

function Part({ block }: { block: Block }) {
  const { color } = useTheme();
  if (block.type === "sum") {
    return (
      <View style={[styles.sum, { backgroundColor: color.notice }]}>
        {block.rows.map(({ label, value }) => (
          <View key={label} accessible style={styles.row}>
            <Txt style={styles.label}>{label}</Txt>
            <Txt style={styles.value}>{value}</Txt>
          </View>
        ))}
      </View>
    );
  }
  if (block.type === "heading") {
    return (
      <Txt variant="figure" accessibilityRole="header" style={styles.heading}>
        {block.text}
      </Txt>
    );
  }
  return block.type === "small" ? (
    <Txt variant="small" color="textMuted">
      {block.text}
    </Txt>
  ) : (
    <Txt>{block.text}</Txt>
  );
}

const styles = StyleSheet.create({
  blocks: { gap: space[3], paddingTop: space[2] },
  heading: { marginTop: space[2] },
  sum: { gap: space[2], padding: 14, borderRadius: radius.control },
  row: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: space[3] },
  label: { flexShrink: 1 },
  value: { fontFamily: fonts.semibold, marginLeft: "auto", textAlign: "right" },
});
