import type { ReactNode } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { radius, space, useTheme } from "../theme";
import { KeyboardRoom } from "./keyboard-room";
import { Txt } from "./txt";

export type DialogProps = {
  visible: boolean;
  title: string;
  /** Called by a tap outside and by Android's back button. */
  onClose: () => void;
  children: ReactNode;
};

/** A small form over the current screen. Its buttons are the last of its children. */
export function Dialog({ visible, title, onClose, children }: DialogProps) {
  const { color } = useTheme();
  const { top, bottom } = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="fade" transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <KeyboardRoom>
        <View style={[styles.stage, { backgroundColor: color.scrim, paddingTop: top + space[4], paddingBottom: bottom + space[4] }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
          <View
            accessibilityViewIsModal
            style={[styles.card, { backgroundColor: color.bg, borderColor: color.border }]}
          >
            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
              <Txt variant="heading" accessibilityRole="header">
                {title}
              </Txt>
              {children}
            </ScrollView>
          </View>
        </View>
      </KeyboardRoom>
    </Modal>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, justifyContent: "center", paddingHorizontal: space[4] },
  card: { flexShrink: 1, borderWidth: 1, borderRadius: radius.card, overflow: "hidden" },
  body: { padding: space[5], gap: space[4] },
});
