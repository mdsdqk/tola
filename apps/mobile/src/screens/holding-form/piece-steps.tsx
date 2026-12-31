import { JEWELLERY_TYPE_LABEL, JEWELLERY_TYPES, KIND_LABEL, KINDS, type JewelleryType, type Kind } from "@tola/core";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";

import { fonts, radius, space, useTheme } from "@/theme";
import { Icon, PiecePicture, Txt } from "@/ui";

const EXAMPLES: Record<Kind, string> = {
  jewellery: "Necklace, bangle, chain, ring...",
  coin: "From a bank, jeweller or temple",
  bar: "Also called a biscuit",
  digital: "Bought in an app",
  sgb: "Sovereign gold bond, or SGB",
  manual: "Gold ETF, fund or anything else",
};

const STAGGER = 35;

export type KindStepProps = {
  /** The owner's place among the members, for the colour of the pictures. */
  owner: number;
  onPick: (kind: Kind) => void;
};

export function KindStep({ owner, onPick }: KindStepProps) {
  const { color } = useTheme();
  return (
    <View style={styles.list}>
      <Txt variant="title" accessibilityRole="header">
        What is it?
      </Txt>
      {KINDS.map((kind, index) => (
        <Animated.View key={kind} entering={FadeInDown.duration(400).delay(index * STAGGER)}>
          <Pressable
            onPress={() => onPick(kind)}
            accessibilityRole="button"
            accessibilityLabel={`${KIND_LABEL[kind]}. ${EXAMPLES[kind]}`}
            style={({ pressed }) => [
              styles.kind,
              { borderColor: color.border, backgroundColor: pressed ? color.pressed : color.bg },
            ]}
          >
            <PiecePicture form={kind} owner={owner} size={58} />
            <View style={styles.words}>
              <Txt style={styles.name}>{KIND_LABEL[kind]}</Txt>
              <Txt variant="small" color="textMuted">
                {EXAMPLES[kind]}
              </Txt>
            </View>
            <Icon name="next" color="textMuted" />
          </Pressable>
        </Animated.View>
      ))}
    </View>
  );
}

export type JewelleryStepProps = {
  owner: number;
  /** Null is any other jewellery. */
  onPick: (type: JewelleryType | null) => void;
};

export function JewelleryStep({ owner, onPick }: JewelleryStepProps) {
  const { color } = useTheme();
  return (
    <View style={styles.list}>
      <Txt variant="title" accessibilityRole="header">
        Which kind of jewellery?
      </Txt>
      <View style={styles.grid}>
        {[...JEWELLERY_TYPES, null].map((type, index) => (
          <Animated.View
            key={type ?? "other"}
            entering={ZoomIn.duration(400).delay(index * STAGGER)}
            style={styles.cell}
          >
            <Pressable
              onPress={() => onPick(type)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.tile,
                { borderColor: color.border, backgroundColor: pressed ? color.pressed : color.bg },
              ]}
            >
              <PiecePicture form={type ?? "jewellery"} owner={owner} size={88} />
              <Txt variant="strong" style={styles.centre}>
                {type === null ? "Other" : JEWELLERY_TYPE_LABEL[type]}
              </Txt>
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  kind: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: space[3],
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: radius.card,
  },
  words: { flex: 1 },
  name: { fontFamily: fonts.semibold, fontSize: 19, lineHeight: 24 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  cell: { flexGrow: 1, flexBasis: "40%" },
  tile: { alignItems: "center", gap: space[2], paddingTop: 14, paddingBottom: space[3], borderWidth: 1, borderRadius: radius.card },
  centre: { textAlign: "center" },
});
