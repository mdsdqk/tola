import { type ComponentRef, type Ref, useState } from "react";
import { StyleSheet, TextInput, type TextInputProps, View } from "react-native";

import { fonts, radius, space, useTheme } from "../theme";
import { Field, type FieldProps } from "./field";
import { Icon, type IconName } from "./icon";
import { Txt } from "./txt";

export type TextFieldRef = ComponentRef<typeof TextInput>;

export type TextFieldProps = Omit<TextInputProps, "ref"> &
  Omit<FieldProps, "children"> & {
    prefix?: string;
    suffix?: string;
    icon?: IconName;
    large?: boolean;
    ref?: Ref<TextFieldRef>;
  };

export function TextField({
  label,
  labelHidden,
  optional,
  hint,
  error,
  prefix,
  suffix,
  icon,
  large = false,
  ref,
  style,
  onFocus,
  onBlur,
  ...input
}: TextFieldProps) {
  const { color } = useTheme();
  const [focused, setFocused] = useState(false);
  const affix = large ? styles.largeAffix : undefined;

  return (
    <Field label={label} labelHidden={labelHidden} optional={optional} hint={hint} error={error}>
      <View
        style={[
          styles.box,
          large && styles.large,
          { backgroundColor: color.bg, borderColor: error ? color.negative : focused ? color.accent : color.fieldBorder },
        ]}
      >
        {icon ? <Icon name={icon} color="textMuted" /> : null}
        {prefix ? (
          <Txt color="textMuted" style={affix}>
            {prefix}
          </Txt>
        ) : null}
        <TextInput
          ref={ref}
          accessibilityLabel={optional ? `${label}, optional` : label}
          accessibilityHint={error ?? hint}
          placeholderTextColor={color.textMuted}
          selectionColor={color.accent}
          {...input}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            large && styles.largeInput,
            input.multiline && styles.multiline,
            { color: color.text },
            style,
          ]}
        />
        {suffix ? (
          <Txt color="textMuted" style={affix}>
            {suffix}
          </Txt>
        ) : null}
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  box: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: radius.control,
  },
  large: { minHeight: 64 },
  input: {
    flex: 1,
    alignSelf: "stretch",
    minWidth: 0,
    paddingHorizontal: 0,
    paddingVertical: space[2],
    fontFamily: fonts.regular,
    fontSize: 17,
    fontVariant: ["tabular-nums", "lining-nums"],
  },
  largeInput: { fontFamily: fonts.display, fontSize: 28 },
  largeAffix: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32 },
  multiline: { minHeight: 86, textAlignVertical: "top" },
});
