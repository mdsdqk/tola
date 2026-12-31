import { useFonts } from "expo-font";
import { DefaultTheme, type NativeStackNavigationOptions, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { DatabaseProvider, refreshRate, usePortfolioExists } from "@/data";
import { RecoveryScreen } from "@/screens/recovery/recovery-screen";
import { fontAssets, useTheme } from "@/theme";
import { Toast } from "@/ui";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const { color } = useTheme();

  // The splash screen stays up meanwhile. A failed font falls back to the system's.
  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider
      value={{
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          primary: color.accent,
          background: color.bg,
          card: color.bg,
          text: color.text,
          border: color.border,
        },
      }}
    >
      <StatusBar style="dark" />
      <GestureHandlerRootView style={{ flex: 1 }}>
        <DatabaseProvider fallback={(error, retry) => <RecoveryScreen error={error} onRetry={retry} />}>
          <Routes />
          <Toast />
        </DatabaseProvider>
      </GestureHandlerRootView>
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
        <Stack.Screen name="holdings/[id]/index" options={{ animation: "fade", animationDuration: 200 }} />
        <Stack.Screen name="holdings/[id]/edit" options={{ presentation: "modal" }} />
        <Stack.Screen name="holdings/[id]/sale" options={sheet} />
        <Stack.Screen name="settings/members" options={nativeHeader} />
      </Stack.Protected>
    </Stack>
  );
}
