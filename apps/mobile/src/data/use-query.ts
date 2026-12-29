import { addDatabaseChangeListener } from "expo-sqlite";
import { useEffect, useRef, useState } from "react";

/** Long enough for one transaction's events to arrive together. */
const GROUP_MS = 16;

/**
 * Runs a query, and again whenever one of `tables` changes. `key` stands for the
 * query's arguments. The last result stays while a new one is on its way.
 */
export function useQuery<T>(tables: readonly string[], run: () => Promise<T>, key = ""): T | undefined {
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
    void load();

    return () => {
      cancelled = true;
      if (timer !== null) clearTimeout(timer);
      subscription.remove();
    };
  }, [key]);

  // A query that fails is a bug. Hand it to the error boundary.
  if (state.error !== undefined) throw state.error;
  return state.data;
}
