import { RELATION_LABEL, RELATIONS, type Relation } from "@tola/core";
import { StyleSheet, View } from "react-native";

import type { MemberRow } from "@/data";
import { space } from "@/theme";
import { Button, ChipGroup, Dialog, Field, TextField } from "@/ui";

const OTHER_RELATIONS = RELATIONS.filter((relation) => relation !== "self");

export type MemberEditModalProps = {
  member: MemberRow | null;
  name: string;
  relation: Relation;
  saving: boolean;
  onName: (name: string) => void;
  onRelation: (relation: Relation) => void;
  onSave: () => void;
  onClose: () => void;
  nameError?: string;
  relationError?: string;
};

export function MemberEditModal({
  member,
  name,
  relation,
  saving,
  onName,
  onRelation,
  onSave,
  onClose,
  nameError,
  relationError,
}: MemberEditModalProps) {
  const self = member?.relation === "self";

  return (
    <Dialog visible={member !== null} title={self ? "Rename" : "Edit"} onClose={onClose}>
      <TextField label="Name" value={name} onChangeText={onName} error={nameError} autoFocus />
      {self ? null : (
        <Field label="Relation" error={relationError}>
          <ChipGroup
            label="Relation"
            value={relation}
            onChange={onRelation}
            options={OTHER_RELATIONS.map((value) => ({ value, label: RELATION_LABEL[value] }))}
          />
        </Field>
      )}
      <View style={styles.actions}>
        <Button title="Cancel" onPress={onClose} />
        <Button title="Save" onPress={onSave} variant="primary" busy={saving} />
      </View>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: space[2] },
});
