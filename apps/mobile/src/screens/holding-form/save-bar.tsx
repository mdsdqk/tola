import { StyleSheet, View } from "react-native";

import { space, useTheme } from "@/theme";
import { Button } from "@/ui";

export type SaveBarProps = {
  editing: boolean;
  /** The keyboard is open, so only the main button stays, to leave room for the fields. */
  typing: boolean;
  saving: "save" | "another" | null;
  onSave: () => void;
  onSaveAnother: () => void;
};

export function SaveBar({ editing, typing, saving, onSave, onSaveAnother }: SaveBarProps) {
  const { color } = useTheme();
  return (
    <View style={[styles.bar, { borderTopColor: color.border, backgroundColor: color.bg }]}>
      <Button
        title="Save"
        variant="primary"
        onPress={onSave}
        busy={saving === "save"}
        busyTitle="Saving…"
        disabled={saving !== null}
      />
      {editing || typing ? null : (
        <Button
          title="Save and add another"
          variant="ghost"
          onPress={onSaveAnother}
          busy={saving === "another"}
          busyTitle="Saving…"
          disabled={saving !== null}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: 2, paddingHorizontal: space[4], paddingTop: 10, paddingBottom: space[2], borderTopWidth: 1 },
});
