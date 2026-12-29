import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { space } from "@/theme";
import { Button, Screen, Txt } from "@/ui";

/** Shown when the database won't open. It offers nothing that could remove data. */
export function RecoveryScreen({ error, onRetry }: { error: Error; onRetry: () => void }) {
  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return (
    <Screen>
      <View style={styles.body}>
        <Txt variant="heading" accessibilityRole="header">
          Your data is still on this phone. Tola couldn't open it.
        </Txt>
        <Button title="Try again" variant="primary" onPress={onRetry} />
        <Txt variant="caption" color="textMuted" selectable>
          {error.message}
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[5], paddingTop: space[7] },
});
