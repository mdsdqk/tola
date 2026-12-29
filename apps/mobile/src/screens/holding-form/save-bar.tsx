import { StyleSheet, useWindowDimensions, View } from "react-native";

import { LARGE_TEXT, space, useTheme } from "@/theme";
import { Button, type Form, HoldingJewel, Txt } from "@/ui";

import type { Worth } from "./form-values";

export type SaveBarProps = {
  form: Form;
  worth: Worth;
  editing: boolean;
  /** The keyboard is open: one row, to leave room for the fields. */
  typing: boolean;
  saving: "save" | "another" | null;
  onNext: () => void;
  onSave: () => void;
  onSaveAnother: () => void;
};

export function SaveBar({ form, worth, editing, typing, saving, onNext, onSave, onSaveAnother }: SaveBarProps) {
  const { color } = useTheme();
  const large = useWindowDimensions().fontScale >= LARGE_TEXT;
  const spoken = worth.label === null ? "No value yet" : undefined;
  const figure = (
    <Txt
      variant={typing ? "figure" : "figureLarge"}
      numberOfLines={1}
      adjustsFontSizeToFit
      accessibilityLabel={spoken}
      style={styles.figure}
    >
      {worth.figure}
    </Txt>
  );
  const label = worth.label ? (
    <Txt variant={typing ? "small" : "body"} color={typing ? "textMuted" : "text"}>
      {worth.label}
    </Txt>
  ) : null;

  return (
    <View style={[styles.bar, typing && styles.typing, { borderTopColor: color.frame, backgroundColor: color.bg }]}>
      <View style={[styles.worth, typing && styles.fill]}>
        <HoldingJewel form={form} size={typing ? 44 : 58} />
        <View style={styles.fill}>
          {label}
          {typing ? (
            figure
          ) : worth.note ? (
            <Txt color="textMuted">{worth.note}</Txt>
          ) : null}
        </View>
        {typing ? null : figure}
      </View>
      {typing ? (
        <Button title="Next" variant="primary" onPress={onNext} />
      ) : editing ? (
        <Button title="Save" variant="primary" onPress={onSave} busy={saving !== null} busyTitle="Saving…" />
      ) : (
        <>
          <View style={styles.actions}>
            <View style={styles.save}>
              <Button
                title="Save"
                onPress={onSave}
                busy={saving === "save"}
                busyTitle="Saving…"
                disabled={saving !== null}
              />
            </View>
            <View style={styles.another}>
              <Button
                title="Save and add another"
                variant="primary"
                onPress={onSaveAnother}
                busy={saving === "another"}
                busyTitle="Saving…"
                disabled={saving !== null}
              />
            </View>
          </View>
          {/* At the largest text sizes the form needs this space more. */}
          {large ? null : (
            <Txt variant="small" color="textMuted" style={styles.hint}>
              The next one keeps kind, purity, owner and acquisition.
            </Txt>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: space[3], paddingHorizontal: space[4], paddingTop: space[3], paddingBottom: space[4], borderTopWidth: 1 },
  typing: { flexDirection: "row", alignItems: "center", paddingVertical: space[2], paddingBottom: space[2] },
  worth: { flexDirection: "row", alignItems: "center", gap: space[3] },
  fill: { flex: 1 },
  figure: { flexShrink: 1 },
  actions: { flexDirection: "row", gap: space[2] },
  save: { flex: 1 },
  another: { flex: 2 },
  hint: { textAlign: "center" },
});
