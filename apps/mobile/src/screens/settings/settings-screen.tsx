import { KIND_GROUP_LABEL, type Errors } from "@tola/core";
import Constants from "expo-constants";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";

import { saveDeductions, useDeductions, useMembers } from "@/data";
import { fieldMessage } from "@/lib/messages";
import { LARGE_TEXT, space } from "@/theme";
import { Button, Card, Row, Screen, TextField, Txt } from "@/ui";

import {
  DEDUCTION_KINDS,
  deductionInput,
  deductionsChanged,
  deductionTextsFrom,
  type DeductionTexts,
} from "./deduction-text";

const TAB_EDGES = ["top", "right", "left"] as const;

export function SettingsScreen() {
  const router = useRouter();
  const members = useMembers();
  const deductions = useDeductions();
  const stackFields = useWindowDimensions().fontScale >= LARGE_TEXT;
  const [edits, setEdits] = useState<Partial<DeductionTexts>>({});
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  if (members === undefined || deductions === undefined) {
    return <Screen edges={TAB_EDGES}>{null}</Screen>;
  }

  const texts = { ...deductionTextsFrom(deductions), ...edits };
  const dirty = deductionsChanged(texts, deductions);
  const names = members.map((member) => member.name).join(", ");
  const version = Constants.expoConfig?.version ?? "0.1.0";

  async function save() {
    setSaving(true);
    try {
      const result = await saveDeductions(deductionInput(texts));
      if (!result.ok) {
        setErrors(result.errors);
        return;
      }
      setErrors({});
      setEdits({});
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  function change(kind: (typeof DEDUCTION_KINDS)[number], value: string) {
    setEdits((current) => ({ ...current, [kind]: value }));
    setSaved(false);
    if (errors[kind]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[kind];
        return next;
      });
    }
  }

  return (
    <Screen edges={TAB_EDGES}>
      <View style={styles.stack}>
        <Txt variant="title" accessibilityRole="header">
          Settings
        </Txt>

        <Card>
          <Row plain label="Members" value={names} onPress={() => router.push("/settings/members")} />
        </Card>

        <Card>
          <View style={styles.card}>
            <Txt variant="heading" accessibilityRole="header">
              Buyback deductions
            </Txt>
            <Txt color="textMuted">
              What a jeweller is likely to deduct when you sell or exchange. Used for buyback value.
            </Txt>
            <View style={[styles.fields, stackFields && styles.fieldsStacked]}>
              {DEDUCTION_KINDS.map((kind) => (
                <View key={kind} style={stackFields ? styles.fieldStacked : styles.field}>
                  <TextField
                    label={KIND_GROUP_LABEL[kind]}
                    value={texts[kind]}
                    onChangeText={(value) => change(kind, value)}
                    keyboardType="decimal-pad"
                    suffix="%"
                    error={fieldMessage(errors, kind)}
                  />
                </View>
              ))}
            </View>
            <Button
              title={saved && !dirty ? "Saved" : "Save deductions"}
              onPress={() => void save()}
              variant="primary"
              disabled={!dirty}
              busy={saving}
            />
          </View>
        </Card>

        <Txt>There's no backup in this version yet. Your records are only on this phone.</Txt>
        <Txt variant="caption" color="textMuted">
          Tola {version} alpha
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space[5] },
  card: { gap: space[4] },
  fields: { flexDirection: "row", flexWrap: "wrap", gap: space[4] },
  fieldsStacked: { flexDirection: "column" },
  field: { flexGrow: 1, flexBasis: "46%", minWidth: 0 },
  fieldStacked: { width: "100%" },
});
