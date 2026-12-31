import { addDatabaseChangeListener } from "expo-sqlite";
import { useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

/** Long enough for one transaction's events to arrive together. */
const GROUP_MS = 16;

const DAY_MS = 24 * 60 * 60 * 1000;
const INDIA_AHEAD_MS = 5.5 * 60 * 60 * 1000;
const untilMidnight = () => DAY_MS - ((Date.now() + INDIA_AHEAD_MS) % DAY_MS);

/** Calls back when the time of day may matter again: on returning to the app, and at midnight in India. */
function onNewTime(call: () => void): () => void {
  let midnight: ReturnType<typeof setTimeout>;
  function wait() {
    clearTimeout(midnight);
    // A little late, so that the new date has certainly begun.
    midnight = setTimeout(() => {
      call();
      wait();
    }, untilMidnight() + 1000);
  }
  wait();
  const subscription = AppState.addEventListener("change", (state) => {
    if (state !== "active") return;
    call();
    wait();
  });
  return () => {
    clearTimeout(midnight);
    subscription.remove();
  };
}

/**
 * Runs a query, and again whenever one of `tables` changes. `key` stands for the
 * query's arguments. The last result stays while a new one is on its way. `dated` is for
 * an answer that depends on today's date, which goes out of date with no table changing.
 */
export function useQuery<T>(
  tables: readonly string[],
  run: () => Promise<T>,
  { key = "", dated = false }: { key?: string; dated?: boolean } = {},
): T | undefined {
  const [state, setState] = useState<{ data?: T; error?: unknown }>({});
  const latest = useRef({ tables, run });
  latest.current = { tables, run };

  useEffect(() => {
    let cancelled = false;
    let sequence = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function load() {
      const mine = ++sequence;
      try {
        const data = await latest.current.run();
        if (!cancelled && mine === sequence) setState({ data });
      } catch (error) {
        if (!cancelled && mine === sequence) setState({ error });
      }
    }

    // Subscribe before the first run, so no change can slip between the two.
    const subscription = addDatabaseChangeListener(({ tableName }) => {
      if (timer !== null || !latest.current.tables.includes(tableName)) return;
      timer = setTimeout(() => {
        timer = null;
        void load();
      }, GROUP_MS);
    });
    const stopClock = dated ? onNewTime(() => void load()) : null;
    void load();

    return () => {
      cancelled = true;
      stopClock?.();
      if (timer !== null) clearTimeout(timer);
      subscription.remove();
    };
  }, [key, dated]);

  // A query that fails is a bug. Hand it to the error boundary.
  if (state.error !== undefined) throw state.error;
  return state.data;
}
