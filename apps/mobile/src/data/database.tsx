import { drizzle } from "drizzle-orm/expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { openDatabaseAsync } from "expo-sqlite";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import migrations from "../../drizzle/migrations";
import type { Db } from "./write";

let db: Db | null = null;
let opening: Promise<void> | null = null;

async function open(): Promise<void> {
  const connection = await openDatabaseAsync("tola.db", { enableChangeListener: true });
  try {
    await connection.execAsync("PRAGMA journal_mode = WAL");
    await connection.execAsync("PRAGMA foreign_keys = ON");
    const opened = drizzle(connection);
    await migrate(opened, migrations);
    db = opened;
  } catch (error) {
    // Close so a retry starts clean. The file is left exactly as it is.
    await connection.closeAsync().catch(() => undefined);
    throw error;
  }
}

/** Opens and migrates once, however often the provider mounts. */
function openOnce(): Promise<void> {
  opening ??= open().catch((error: unknown) => {
    opening = null;
    throw error;
  });
  return opening;
}

/** For the hooks and actions, which only run under a ready DatabaseProvider. */
export function getDb(): Db {
  if (!db) throw new Error("The database isn't open. Render inside DatabaseProvider.");
  return db;
}

export interface DatabaseProviderProps {
  children: ReactNode;
  fallback: (error: Error, retry: () => void) => ReactNode;
}

export function DatabaseProvider({ children, fallback }: DatabaseProviderProps) {
  const [ready, setReady] = useState(db !== null);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    openOnce().then(
      () => {
        if (!cancelled) setReady(true);
      },
      (reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason : new Error(String(reason)));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setError(null);
    setAttempt((count) => count + 1);
  }, []);

  if (error) return fallback(error, retry);
  return ready ? children : null;
}
