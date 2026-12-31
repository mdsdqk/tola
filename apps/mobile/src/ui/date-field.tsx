import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Keyboard, Platform, Pressable, StyleSheet, View } from "react-native";

import { radius, space, useTheme } from "../theme";
import { Button } from "./button";
import { Field, type FieldProps } from "./field";
import { IconButton } from "./icon-button";
import { Txt } from "./txt";

export type DateFieldProps = Omit<FieldProps, "children"> & {
  /** YYYY-MM-DD */
  value: string | null;
  onChange: (value: string | null) => void;
  max?: string;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Local date parts throughout: toISOString would give yesterday in India before 05:30.
function toDate(value: string): Date {
  const [year = 0, month = 1, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toValue(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function show(value: string): string {
  const date = toDate(value);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function DateField({ label, labelHidden, optional, hint, error, value, onChange, max }: DateFieldProps) {
  const { color } = useTheme();
  const [open, setOpen] = useState(false);
  const text = value ? show(value) : "Choose a date";
  const maximum = max ? toDate(max) : undefined;
  const ios = Platform.OS === "ios";

  return (
    <Field label={label} labelHidden={labelHidden} optional={optional} hint={hint} error={error}>
      <View style={[styles.box, { backgroundColor: color.bg, borderColor: error ? color.negative : color.fieldBorder }]}>
        <Pressable
          onPress={() => {
            Keyboard.dismiss();
            setOpen(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${text}`}
          accessibilityHint={error ?? hint}
          style={({ pressed }) => [styles.value, pressed && { backgroundColor: color.pressed }]}
        >
          <Txt color={value ? "text" : "textMuted"}>
            {text}
          </Txt>
        </Pressable>
        {optional && value ? (
          <IconButton
            icon="close"
            label={`Clear ${label}`}
            color="textMuted"
            onPress={() => {
              setOpen(false);
              onChange(null);
            }}
          />
        ) : null}
      </View>
      {open ? (
        <>
          <DateTimePicker
            mode="date"
            display={ios ? "inline" : "default"}
            value={value ? toDate(value) : (maximum ?? new Date())}
            maximumDate={maximum}
            themeVariant="light"
            accentColor={color.accent}
            onValueChange={(_event, date) => {
              // Android's picker is a dialog that has closed by now.
              if (!ios) setOpen(false);
              onChange(toValue(date));
            }}
            onDismiss={() => setOpen(false)}
          />
          {ios ? <Button title="Done" variant="ghost" onPress={() => setOpen(false)} /> : null}
        </>
      ) : null}
    </Field>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: radius.control, overflow: "hidden" },
  value: { flex: 1, minHeight: 52, justifyContent: "center", paddingHorizontal: 14, paddingVertical: space[2] },
});
