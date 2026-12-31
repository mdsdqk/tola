import { useState } from "react";
import { Keyboard, Pressable, StyleSheet, View } from "react-native";

import { feel } from "@/lib/feel";
import { radius, space, useTheme } from "@/theme";
import { ChipGroup, DateField, Field, Icon, Segmented, Sheet, TextField, type TextFieldProps, Txt } from "@/ui";

import { type FormValues, type Precision, typedDate } from "./form-values";

export type WhenFieldsProps = {
  values: FormValues;
  onChange: (changes: Partial<FormValues>) => void;
  today: string;
  error?: string;
  /** From the form, for moving between fields. */
  yearInput: Pick<TextFieldProps, "ref" | "onFocus" | "onSubmitEditing" | "returnKeyType" | "submitBehavior">;
};

const PRECISIONS: { value: Precision; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
  { value: "none", label: "Not sure" },
];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function WhenFields({ values, onChange, today, error, yearInput }: WhenFieldsProps) {
  const { color } = useTheme();
  const [choosing, setChoosing] = useState(false);
  const { precision, year, month } = values;
  const label = "When? As much as you remember";
  const chosen = typedDate({ ...values, precision: "day" });
  const monthName = month === null ? "Month" : (MONTHS[month - 1] ?? "Month");

  const yearField = (
    <TextField
      {...yearInput}
      label="Year"
      labelHidden
      placeholder="Year"
      keyboardType="number-pad"
      maxLength={4}
      value={year}
      onChangeText={(text) => onChange({ year: text.replace(/\D/g, "") })}
    />
  );

  return (
    <Field label={label} error={error}>
      <Segmented
        label={label}
        options={PRECISIONS}
        value={precision}
        onChange={(next) => {
          feel.choose();
          onChange({ precision: next });
        }}
      />
      {precision === "year" ? yearField : null}
      {precision === "month" ? (
        <View style={styles.pair}>
          <Pressable
            onPress={() => {
              Keyboard.dismiss();
              setChoosing(true);
            }}
            accessibilityRole="button"
            accessibilityLabel={month === null ? "Choose the month" : `Month, ${monthName}`}
            style={({ pressed }) => [
              styles.month,
              { borderColor: color.fieldBorder, backgroundColor: pressed ? color.pressed : color.bg },
            ]}
          >
            <Txt color={month === null ? "textMuted" : "text"} style={styles.fill}>
              {monthName}
            </Txt>
            <Icon name="down" size={18} color="textMuted" />
          </Pressable>
          <View style={styles.fill}>{yearField}</View>
        </View>
      ) : null}
      {precision === "day" ? (
        <DateField
          label="Date"
          labelHidden
          value={"date" in chosen ? chosen.date : null}
          max={today}
          onChange={(date) => {
            const [y = "", m, d] = date?.split("-") ?? [];
            onChange({ year: y, month: m ? Number(m) : null, day: d ? Number(d) : null });
          }}
        />
      ) : null}
      {choosing ? (
        <Sheet title="Which month?" onClose={() => setChoosing(false)}>
          {(close) => (
            <View style={styles.months}>
              <ChipGroup
                label="Month"
                options={MONTHS.map((name, index) => ({ value: index + 1, label: name }))}
                value={month}
                onChange={(next) => {
                  feel.choose();
                  onChange({ month: next });
                  close();
                }}
              />
            </View>
          )}
        </Sheet>
      ) : null}
    </Field>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: "row", gap: 10 },
  fill: { flex: 1 },
  month: {
    flex: 1,
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: radius.control,
  },
  months: { paddingTop: space[3] },
});
