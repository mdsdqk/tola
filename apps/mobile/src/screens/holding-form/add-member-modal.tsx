import { RELATION_LABEL, RELATIONS, type Errors, type Relation } from "@tola/core";
import { useRef, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

import { addMember } from "@/data";
import { fieldMessage } from "@/lib/messages";
import { space } from "@/theme";
import { Button, ChipGroup, Dialog, Field, TextField } from "@/ui";

export type AddMemberModalProps = {
  onClose: () => void;
  onAdded: (id: string) => void;
};

const OPTIONS = RELATIONS.filter((relation) => relation !== "self").map((relation) => ({
  value: relation,
  label: RELATION_LABEL[relation],
}));

/** Mounted only while open, so it starts empty each time. */
export function AddMemberModal({ onClose, onAdded }: AddMemberModalProps) {
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<Relation>("child");
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const lock = useRef(false);

  async function save() {
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    try {
      const result = await addMember({ name, relation });
      if (result.ok) onAdded(result.value.id);
      else setErrors(result.errors);
    } catch {
      Alert.alert("Couldn't add the member. Try again.");
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }

  const nameError =
    errors.name?.[0] === "has already been taken"
      ? "Someone in your household already has this name."
      : fieldMessage(errors, "name");

  return (
    <Dialog visible title="Add member" onClose={onClose}>
      <TextField
        label="Name"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setErrors({});
        }}
        error={nameError}
        autoCapitalize="words"
        autoFocus
      />
      <Field label="Relation" error={fieldMessage(errors, "relation")}>
        <ChipGroup label="Relation" options={OPTIONS} value={relation} onChange={setRelation} />
      </Field>
      <View style={styles.actions}>
        <Button title="Cancel" onPress={onClose} />
        <Button title="Add member" variant="primary" onPress={save} busy={saving} busyTitle="Saving…" />
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: space[2] },
});
