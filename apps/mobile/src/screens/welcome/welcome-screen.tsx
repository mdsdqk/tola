import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaFrame } from "react-native-safe-area-context";

import { createPortfolio } from "@/data";
import { fieldMessage } from "@/lib/messages";
import { space, useTheme } from "@/theme";
import { BodySheet, Button, HomeJewel, homeJewelHeight, KeyboardRoom, TextField, Txt } from "@/ui";

export function WelcomeScreen() {
  const { color } = useTheme();
  const { width, height } = useSafeAreaFrame();
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  // On success the route guard replaces this screen with the dashboard.
  async function start() {
    if (busy) return;
    setBusy(true);
    try {
      const result = await createPortfolio(name);
      if (result.ok) return;
      setError(fieldMessage(result.errors, "name"));
    } catch {
      setError("Couldn't save. Try again.");
    }
    setBusy(false);
  }

  return (
    <View style={[styles.fill, { backgroundColor: color.bg }]}>
      <KeyboardRoom>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
          <HomeJewel art="empty" tint="sand" turning>
            <Txt variant="big" accessibilityRole="header">
              Tola
            </Txt>
            <Txt color="textMuted" style={styles.centre}>
              Keep track of your family's gold
            </Txt>
          </HomeJewel>
          <BodySheet minHeight={height - homeJewelHeight(width) + 30}>
            <View style={styles.form}>
              <TextField
                label="Your name"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  setError(undefined);
                }}
                error={error}
                autoComplete="name"
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={() => void start()}
              />
              <Button title="Start" busyTitle="Saving…" variant="primary" busy={busy} onPress={() => void start()} />
              <Txt variant="small" color="textMuted" style={styles.centre}>
                No account needed. What you add stays on this phone.
              </Txt>
            </View>
          </BodySheet>
        </ScrollView>
      </KeyboardRoom>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  centre: { textAlign: "center" },
  form: { gap: space[4], paddingBottom: space[5] },
});
