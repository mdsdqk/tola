import type { ComponentRef, ReactNode, Ref } from "react";
import { Platform, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { type Edge, SafeAreaView } from "react-native-safe-area-context";

import { space, useTheme } from "../theme";
import { KeyboardRoom } from "./keyboard-room";

export type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  /** Stays above the content. Brings its own padding. */
  header?: ReactNode;
  /** Stays below the content and above the keyboard. Brings its own padding. */
  footer?: ReactNode;
  onRefresh?: () => void;
  refreshing?: boolean;
  edges?: readonly Edge[];
  /** For scrolling to the top or to the first error. */
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
};

const ALL_EDGES: readonly Edge[] = ["top", "right", "bottom", "left"];

/** For routes that are a sheet on iOS, below the status bar, and a full screen on Android. */
export const SHEET_EDGES: readonly Edge[] = Platform.OS === "ios" ? ["right", "bottom", "left"] : ALL_EDGES;

export function Screen({ children, scroll = true, header, footer, onRefresh, refreshing = false, edges = ALL_EDGES, scrollRef }: ScreenProps) {
  const { color } = useTheme();

  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: color.bg }]}>
      <KeyboardRoom>
        {header}
        {scroll ? (
          <ScrollView
            ref={scrollRef}
            style={styles.fill}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              onRefresh ? (
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  tintColor={color.textMuted}
                  colors={[color.accent]}
                  progressBackgroundColor={color.surface}
                />
              ) : undefined
            }
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, styles.fixed]}>{children}</View>
        )}
        {footer}
      </KeyboardRoom>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { paddingHorizontal: space[4], paddingTop: space[4], paddingBottom: space[5] },
  fixed: { paddingHorizontal: space[4] },
});
