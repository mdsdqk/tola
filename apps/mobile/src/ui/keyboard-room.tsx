import { type ComponentRef, type ReactNode, useEffect, useRef, useState } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";

export type KeyboardRoomProps = {
  children: ReactNode;
};

/** Fills its parent and keeps its children above the keyboard. */
export function KeyboardRoom({ children }: KeyboardRoomProps) {
  if (Platform.OS !== "android") {
    return (
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        {children}
      </KeyboardAvoidingView>
    );
  }
  return <AndroidRoom>{children}</AndroidRoom>;
}

/**
 * Some Android windows shrink for the keyboard and some don't. KeyboardAvoidingView works from the size it had
 * before, so in a window that shrinks it leaves the space twice for a moment. On a small phone that squeezes
 * the form to nothing and the field loses its focus. This measures first and adds only what is still covered.
 */
function AndroidRoom({ children }: KeyboardRoomProps) {
  const view = useRef<ComponentRef<typeof View>>(null);
  const keyboardTop = useRef<number | null>(null);
  const frame = useRef(0);
  const [room, setRoom] = useState(0);

  function measure() {
    cancelAnimationFrame(frame.current);
    // Two frames, so a window that shrinks has been laid out again.
    frame.current = requestAnimationFrame(() => {
      frame.current = requestAnimationFrame(() => {
        view.current?.measureInWindow((_x, y, _width, height) => {
          const top = keyboardTop.current;
          setRoom(top === null ? 0 : Math.max(0, y + height - top));
        });
      });
    });
  }

  useEffect(() => {
    const shown = Keyboard.addListener("keyboardDidShow", (event) => {
      keyboardTop.current = event.endCoordinates.screenY;
      measure();
    });
    const hidden = Keyboard.addListener("keyboardDidHide", () => {
      keyboardTop.current = null;
      cancelAnimationFrame(frame.current);
      setRoom(0);
    });
    return () => {
      shown.remove();
      hidden.remove();
      cancelAnimationFrame(frame.current);
    };
  }, []);

  return (
    <View
      ref={view}
      collapsable={false}
      onLayout={() => {
        if (keyboardTop.current !== null) measure();
      }}
      style={[styles.fill, { paddingBottom: room }]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
