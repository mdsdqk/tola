import { type ReactNode, useEffect } from "react";
import { AccessibilityInfo, Platform, StyleSheet, View } from "react-native";

import { fonts, space } from "../theme";
import { Txt } from "./txt";

export type FieldProps = {
  label: string;
  /** Keeps the label for screen readers only. */
  labelHidden?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
};

export function Field({ label, labelHidden = false, optional, hint, error, children }: FieldProps) {
  // Live regions are Android only, so iOS has to be told.
  useEffect(() => {
    if (error && Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(`${label}: ${error}`);
  }, [label, error]);

  return (
    <View style={styles.field}>
      {labelHidden ? null : (
        <Txt variant="small" style={styles.label}>
          {label}
          {optional ? (
            <Txt variant="small" color="textMuted">
              {"  Optional"}
            </Txt>
          ) : null}
        </Txt>
      )}
      {children}
      {hint ? (
        <Txt variant="caption" color="textMuted">
          {hint}
        </Txt>
      ) : null}
      {error ? (
        <Txt variant="caption" color="negative" accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: space[1] },
  label: { fontFamily: fonts.semibold },
});
