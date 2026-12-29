import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { createPortfolio } from "@/data";
import { fieldMessage } from "@/lib/messages";
import { space } from "@/theme";
import { Button, Card, Jewel, Screen, TextField, Txt } from "@/ui";

export function WelcomeScreen() {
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
    <Screen>
      <View style={styles.body}>
        <View style={styles.jewel}>
          <Jewel art="empty" />
        </View>
        <View>
          <Txt variant="title" accessibilityRole="header" style={styles.brand}>
            Tola
          </Txt>
          <Txt color="textMuted">
            Keep track of your family's gold. It stays on this phone unless you choose otherwise.
          </Txt>
        </View>
        <Card>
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
          </View>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[5] },
  jewel: { paddingHorizontal: 40 },
  brand: { fontSize: 44, lineHeight: 55 },
  form: { gap: space[4] },
});
