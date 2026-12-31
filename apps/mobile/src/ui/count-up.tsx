import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";

import { Txt, type TxtProps } from "./txt";

export type CountUpProps = Omit<TxtProps, "children"> & {
  value: number;
  format: (value: number) => string;
};

const TIME_MS = 900;
const START_AT = 0.82;

/** A figure that runs to its new value. Only what's on the way is made up: it ends on `value` itself. */
export function CountUp({ value, format, ...text }: CountUpProps) {
  const calm = useReducedMotion();
  const [shown, setShown] = useState(() => (calm ? value : Math.round(value * START_AT)));
  const last = useRef(shown);

  useEffect(() => {
    const from = last.current;
    if (calm || from === value) {
      last.current = value;
      setShown(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (time: number) => {
      const part = Math.min(1, Math.max(0, (time - start) / TIME_MS));
      const next = part === 1 ? value : Math.round(from + (value - from) * (1 - (1 - part) ** 4));
      last.current = next;
      setShown(next);
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, calm]);

  return (
    <Txt {...text} accessibilityLabel={format(value)}>
      {format(shown)}
    </Txt>
  );
}
