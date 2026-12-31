import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, type NativeStackNavigationOptions, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppState, Platform } from "react-native";

import { DatabaseProvider, refreshRate, usePortfolioExists } from "@/data";
import { RecoveryScreen } from "@/screens/recovery/recovery-screen";
import { fontAssets, useTheme } from "@/theme";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const { mode, color } = useTheme();
  const base = mode === "dark" ? DarkTheme : DefaultTheme;

  // The splash screen stays up meanwhile. A failed font falls back to the system's.
  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          primary: color.accent,
          background: color.bg,
          card: color.bg,
          text: color.text,
          border: color.border,
        },
      }}
    >
      <StatusBar style="auto" />
      <DatabaseProvider fallback={(error, retry) => <RecoveryScreen error={error} onRetry={retry} />}>
        <Routes />
      </DatabaseProvider>
    </ThemeProvider>
  );
}

function Routes() {
  const exists = usePortfolioExists();
  const { color } = useTheme();
  const answered = exists !== undefined;

  useEffect(() => {
    if (answered) SplashScreen.hide();
  }, [answered]);

  useEffect(() => {
    void refreshRate();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void refreshRate();
    });
    return () => subscription.remove();
  }, []);

  if (!answered) return null;

  const nativeHeader = {
    headerShown: true,
    title: "",
    headerStyle: { backgroundColor: color.bg },
    headerTintColor: color.text,
    headerShadowVisible: false,
    headerBackButtonDisplayMode: "minimal",
  } as const;
  // Android gives a form sheet's flexible content no height, so the sheet never shows.
  const sheet: NativeStackNavigationOptions =
    Platform.OS === "ios"
      ? { presentation: "formSheet", sheetAllowedDetents: [0.9], sheetGrabberVisible: true }
      : { presentation: "modal" };

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
      <Stack.Protected guard={!exists}>
        <Stack.Screen name="welcome" />
      </Stack.Protected>
      <Stack.Protected guard={exists}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="holdings/new" options={{ presentation: "modal" }} />
        <Stack.Screen name="holdings/sold" options={nativeHeader} />
        <Stack.Screen name="holdings/[id]/index" options={nativeHeader} />
        <Stack.Screen name="holdings/[id]/edit" options={{ presentation: "modal" }} />
        <Stack.Screen name="holdings/[id]/sale" options={sheet} />
        <Stack.Screen name="settings/members" options={nativeHeader} />
        <Stack.Screen name="rate" options={sheet} />
      </Stack.Protected>
    </Stack>
  );
}
