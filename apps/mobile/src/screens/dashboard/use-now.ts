import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { AppState } from "react-native";

/** The current time, renewed on return to the screen or the app, so a rate's age stays right. */
export function useNow(): string {
  const [now, setNow] = useState(() => new Date().toISOString());

  useFocusEffect(
    useCallback(() => {
      const update = () => setNow(new Date().toISOString());
      update();
      const subscription = AppState.addEventListener("change", (state) => {
        if (state === "active") update();
      });
      return () => subscription.remove();
    }, []),
  );

  return now;
}
