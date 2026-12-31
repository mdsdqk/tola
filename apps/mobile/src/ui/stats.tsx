import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";

import { type ColorToken, fonts, LARGE_TEXT, space } from "../theme";
import { Icon } from "./icon";
import { Txt } from "./txt";

export type Stat = {
  label: string;
  value: string;
  /** A second figure under the first, such as the percentage. */
  below?: string;
  estimated?: boolean;
  color?: ColorToken;
  /** Makes the whole cell open its explanation. */
  onExplain?: () => void;
};

export type StatsProps = {
  items: Stat[];
};

/** Two or three figures under small labels. At large text sizes each gets its own line. */
export function Stats({ items }: StatsProps) {
  const stacked = useWindowDimensions().fontScale >= LARGE_TEXT;

  return (
    <View style={[styles.stats, stacked && styles.stacked]}>
      {items.map(({ label, value, below, estimated, color, onExplain }) => {
        const spoken = [label, estimated ? `about ${value}` : value, below].filter(Boolean).join(", ");
        const content = (
          <>
            <View style={styles.label}>
              <Txt variant="label" color="textMuted" style={styles.centre}>
                {label}
              </Txt>
              {onExplain ? <Icon name="info" size={18} color="textMuted" /> : null}
            </View>
            <View style={styles.figure}>
              {estimated ? (
                <Txt color={color} style={styles.about}>
                  about
                </Txt>
              ) : null}
              <Txt variant="stat" color={color} numberOfLines={1} adjustsFontSizeToFit>
                {value}
              </Txt>
            </View>
            {below ? (
              <Txt variant="small" color={color} style={[styles.centre, styles.below]}>
                {below}
              </Txt>
            ) : null}
          </>
        );
        const style = [styles.cell, !stacked && styles.share];
        return onExplain ? (
          <Pressable
            key={label}
            onPress={onExplain}
            accessibilityRole="button"
            accessibilityLabel={spoken}
            accessibilityHint="Explains this figure"
            style={({ pressed }) => [style, pressed && styles.pressed]}
          >
            {content}
          </Pressable>
        ) : (
          <View key={label} accessible accessibilityLabel={spoken} style={style}>
            {content}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: "row", paddingBottom: 14 },
  stacked: { flexDirection: "column", gap: space[3] },
  cell: { minHeight: 64, alignItems: "center", paddingVertical: space[1], paddingHorizontal: 2 },
  share: { flex: 1 },
  label: { minHeight: 24, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 },
  centre: { textAlign: "center", flexShrink: 1 },
  figure: { maxWidth: "100%", flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", justifyContent: "center", columnGap: 4 },
  about: { fontFamily: fonts.regular, fontSize: 15 },
  below: { fontFamily: fonts.medium },
  pressed: { opacity: 0.6 },
});
