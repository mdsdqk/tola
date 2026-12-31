import { RELATION_LABEL, type Errors, type Relation } from "@tola/core";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

import { addMember, removeMember, updateMember, useMembers, type MemberRow } from "@/data";
import { setShownOwner } from "@/lib/landing";
import { fieldMessage } from "@/lib/messages";
import { open } from "@/lib/navigate";
import { space, useTheme } from "@/theme";
import { Badge, Button, Card, ChipGroup, Dot, Field, Screen, TextField, Txt } from "@/ui";

import { MemberEditModal } from "./member-edit-modal";
import { memberHoldingsLine, memberNameError, stillOwnsMessage } from "./member-text";

const EDGES = ["right", "bottom", "left"] as const;
const OTHER_RELATIONS = ["spouse", "child", "parent", "sibling", "other"] as const;

function withoutField(errors: Errors, field: string): Errors {
  if (!errors[field]) return errors;
  const next = { ...errors };
  delete next[field];
  return next;
}

export function MembersScreen() {
  const router = useRouter();
  const { color, memberColor } = useTheme();
  const members = useMembers();
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<Relation>("child");
  const [addErrors, setAddErrors] = useState<Errors>({});
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<MemberRow | null>(null);
  const [editName, setEditName] = useState("");
  const [editRelation, setEditRelation] = useState<Relation>("child");
  const [editErrors, setEditErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  if (members === undefined) {
    return <Screen edges={EDGES}>{null}</Screen>;
  }

  function openEdit(member: MemberRow) {
    setEditing(member);
    setEditName(member.name);
    setEditRelation(member.relation);
    setEditErrors({});
  }

  async function saveEdit() {
    if (!editing) return;
    setSaving(true);
    try {
      const result = await updateMember(editing.id, {
        name: editName,
        relation: editing.relation === "self" ? "self" : editRelation,
      });
      if (!result.ok) {
        setEditErrors(result.errors);
        return;
      }
      setEditing(null);
    } finally {
      setSaving(false);
    }
  }

  function askRemove(member: MemberRow) {
    if (member.heldCount + member.soldCount > 0) {
      Alert.alert(stillOwnsMessage(member.name, member.heldCount, member.soldCount), undefined, [
        { text: "Show them", onPress: () => showHoldings(member) },
        { text: "OK" },
      ]);
      return;
    }
    Alert.alert(`Remove ${member.name}?`, undefined, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          void removeMember(member.id);
        },
      },
    ]);
  }

  function showHoldings(member: MemberRow) {
    if (member.heldCount === 0) {
      open("/holdings/sold");
      return;
    }
    setShownOwner(member.id);
    router.dismissTo("/holdings");
  }

  async function add() {
    setAdding(true);
    try {
      const result = await addMember({ name, relation });
      if (!result.ok) {
        setAddErrors(result.errors);
        return;
      }
      setName("");
      setRelation("child");
      setAddErrors({});
    } finally {
      setAdding(false);
    }
  }

  return (
    <Screen edges={EDGES}>
      <View style={styles.stack}>
        <View style={styles.head}>
          <Txt variant="title" accessibilityRole="header">
            Members
          </Txt>
          <Txt color="textMuted">Everyone whose gold you track.</Txt>
        </View>

        <Card>
          {members.map((member, position) => (
            <View
              key={member.id}
              style={[styles.member, position > 0 && [styles.ruled, { borderTopColor: color.border }]]}
            >
              <View style={styles.identity}>
                <Dot color={memberColor(member.index)} />
                <View style={styles.who}>
                  <View style={styles.nameLine}>
                    <Txt variant="strong">{member.name}</Txt>
                    <Badge text={RELATION_LABEL[member.relation]} />
                  </View>
                  <Txt variant="small" color="textMuted">
                    {memberHoldingsLine(member.heldCount, member.soldCount)}
                  </Txt>
                </View>
              </View>
              <View style={styles.actions}>
                <Button
                  title={member.relation === "self" ? "Rename" : "Edit"}
                  variant="ghost"
                  onPress={() => openEdit(member)}
                />
                {member.relation === "self" ? null : (
                  <Button title="Remove" variant="ghostDanger" onPress={() => askRemove(member)} />
                )}
              </View>
            </View>
          ))}
        </Card>

        <Card>
          <View style={styles.form}>
            <Txt variant="heading" accessibilityRole="header">
              Add a member
            </Txt>
            <TextField
              label="Name"
              placeholder="Meera"
              value={name}
              onChangeText={(value) => {
                setName(value);
                setAddErrors((current) => withoutField(current, "name"));
              }}
              error={memberNameError(fieldMessage(addErrors, "name"))}
            />
            <Field label="Relation" error={fieldMessage(addErrors, "relation")}>
              <ChipGroup
                label="Relation"
                value={relation}
                onChange={(value) => {
                  setRelation(value);
                  setAddErrors((current) => withoutField(current, "relation"));
                }}
                options={OTHER_RELATIONS.map((value) => ({ value, label: RELATION_LABEL[value] }))}
              />
            </Field>
            <Button title="Add member" variant="primary" onPress={() => void add()} busy={adding} />
          </View>
        </Card>
      </View>

      <MemberEditModal
        member={editing}
        name={editName}
        relation={editRelation}
        saving={saving}
        onName={(value) => {
          setEditName(value);
          setEditErrors((current) => withoutField(current, "name"));
        }}
        onRelation={(value) => {
          setEditRelation(value);
          setEditErrors((current) => withoutField(current, "relation"));
        }}
        onSave={() => void saveEdit()}
        onClose={() => setEditing(null)}
        nameError={memberNameError(fieldMessage(editErrors, "name"))}
        relationError={fieldMessage(editErrors, "relation")}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space[5] },
  head: { gap: space[2] },
  member: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[2],
    paddingVertical: space[3],
  },
  ruled: { borderTopWidth: 1 },
  identity: { flexShrink: 1, flexDirection: "row", alignItems: "center", gap: space[2] },
  who: { flexShrink: 1, gap: space[1] },
  nameLine: { flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap" },
  actions: { flexDirection: "row", flexWrap: "wrap", marginLeft: "auto" },
  form: { gap: space[4] },
});
