import { ScrollView, StyleSheet, View } from "react-native";

import { type ColorValue, space } from "../theme";
import { Chip } from "./chip";
import { Dot } from "./dot";
import { Emblem } from "./emblem";
import type { Form } from "./form";
import { Icon, type IconName } from "./icon";

export type ChipOption<T extends string | number> = {
  value: T;
  label: string;
  emblem?: Form;
  dot?: ColorValue;
};

export type ChipGroupProps<T extends string | number> = {
  options: ChipOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  label: string;
  trailing?: { title: string; icon?: IconName; onPress: () => void };
  scroll?: boolean;
};

export function ChipGroup<T extends string | number>({ options, value, onChange, label, trailing, scroll }: ChipGroupProps<T>) {
  const chips = (
    <>
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <Chip
            key={option.value}
            title={option.label}
            checked={checked}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked, selected: checked }}
          >
            {option.emblem ? <Emblem form={option.emblem} size={24} color={checked ? "accentStrong" : "text"} /> : null}
            {option.dot ? <Dot color={option.dot} /> : null}
          </Chip>
        );
      })}
      {trailing ? (
        <Chip title={trailing.title} onPress={trailing.onPress} accessibilityRole="button">
          {trailing.icon ? <Icon name={trailing.icon} size={18} /> : null}
        </Chip>
      ) : null}
    </>
  );

  if (!scroll) {
    return (
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.wrap}>
        {chips}
      </View>
    );
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.bleed}
      contentContainerStyle={styles.row}
    >
      {chips}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
  // Runs to the screen's edge, past the 16 of side padding.
  bleed: { flexGrow: 0, marginRight: -space[4] },
  row: { gap: space[2], paddingRight: space[4] },
});
