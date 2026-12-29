import { KINDS, KIND_GROUP_LABEL, type Kind } from "@tola/core";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useHoldings, useMembers, type HoldingsFilter } from "@/data";
import { plural } from "@/lib/plural";
import { fonts, radius, space, useTheme } from "@/theme";
import { Button, Chip, ChipGroup, Emblem, Segmented, SheetHeader, Txt } from "@/ui";

export type FilterSheetProps = {
  visible: boolean;
  draft: HoldingsFilter;
  onDraft: (filter: HoldingsFilter) => void;
  onClear: () => void;
  onShow: () => void;
  onClose: () => void;
};

const STATUS_OPTIONS = [
  { value: "held" as const, label: "Held" },
  { value: "sold" as const, label: "Sold" },
  { value: "all" as const, label: "All" },
];

export function FilterSheet({ visible, draft, onDraft, onClear, onShow, onClose }: FilterSheetProps) {
  const { color, memberColor } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const members = useMembers();
  const preview = useHoldings(draft);
  const count = preview?.length ?? 0;

  function toggleKind(kind: Kind) {
    const kinds = draft.kinds.includes(kind) ? draft.kinds.filter((item) => item !== kind) : [...draft.kinds, kind];
    onDraft({ ...draft, kinds });
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: color.scrim }]}>
        <Pressable style={styles.dismiss} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
        <View style={[styles.sheet, { backgroundColor: color.bg, borderColor: color.border, paddingBottom: space[4] + bottom }]}>
          <SheetHeader title="Filter" onClose={onClose} />
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <Txt variant="small" accessibilityRole="header" style={styles.label}>
              Member
            </Txt>
            <ChipGroup
              label="Member"
              value={draft.memberId ?? ""}
              onChange={(value) => onDraft({ ...draft, memberId: value === "" ? null : value })}
              options={[
                { value: "", label: "All" },
                ...(members ?? []).map((member) => ({
                  value: member.id,
                  label: member.name,
                  dot: memberColor(member.index),
                })),
              ]}
            />

            <Txt variant="small" accessibilityRole="header" style={styles.label}>
              Kind
            </Txt>
            <View accessibilityRole="none" style={styles.kinds}>
              {KINDS.map((kind) => {
                const checked = draft.kinds.includes(kind);
                return (
                  <Chip
                    key={kind}
                    title={KIND_GROUP_LABEL[kind]}
                    checked={checked}
                    onPress={() => toggleKind(kind)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                  >
                    <Emblem form={kind} size={24} color={checked ? "accentStrong" : "text"} />
                  </Chip>
                );
              })}
            </View>

            <Txt variant="small" accessibilityRole="header" style={styles.label}>
              Status
            </Txt>
            <Segmented
              label="Status"
              value={draft.status}
              onChange={(status) => onDraft({ ...draft, status })}
              options={STATUS_OPTIONS}
            />
          </ScrollView>
          <View style={styles.actions}>
            <View style={styles.action}>
              <Button title="Clear" onPress={onClear} />
            </View>
            <View style={styles.action}>
              <Button title={`Show ${plural(count, "holding")}`} onPress={onShow} variant="primary" />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  dismiss: { flex: 1 },
  sheet: {
    maxHeight: "88%",
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
  },
  body: { paddingHorizontal: space[4], paddingTop: space[4], paddingBottom: space[4], gap: space[3] },
  label: { fontFamily: fonts.semibold },
  kinds: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
  actions: { flexDirection: "row", gap: space[2], paddingHorizontal: space[4] },
  action: { flex: 1 },
});
