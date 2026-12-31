import { cardsFor, type Card, type CardsInput, type SeenCards } from "@tola/core";
import { eq } from "drizzle-orm";

import { appState } from "./schema";
import { transaction, type Db } from "./write";

const KEY = "cards_seen";
const NEXT_SET_MS = 3 * 60 * 60 * 1000;

interface Memory {
  opening: number;
  seen: SeenCards;
}

function readMemory(text: string | undefined): Memory {
  try {
    const { opening, seen } = JSON.parse(text ?? "") as Partial<Memory>;
    if (typeof opening === "number" && Number.isSafeInteger(opening) && seen && typeof seen === "object") return { opening, seen };
  } catch {
    // Losing this only means a card may come round again early.
  }
  return { opening: 0, seen: {} };
}

/**
 * Which Worth a look cards are due. A set stays put while the app is in use, and moves on
 * when it is opened again, or after a few hours.
 */
export function createCardDeck({ db, now }: { db: Db; now: () => string }) {
  let current: Promise<Memory & { from: number }> | null = null;
  let shown: SeenCards = {};

  async function open(): Promise<Memory & { from: number }> {
    const rows = await db.select().from(appState).where(eq(appState.key, KEY));
    const { opening, seen } = readMemory(rows[0]?.value);
    shown = {};
    return { opening: opening + 1, seen, from: Date.parse(now()) };
  }

  return async function cards(input: Omit<CardsInput, "seen" | "opening">): Promise<Card[]> {
    const time = Date.parse(now());
    if (current) {
      const { from } = await current;
      if (time < from || time - from >= NEXT_SET_MS) current = null;
    }
    current ??= open();
    const { opening, seen } = await current;
    // Always worked out from what was seen before this opening, so a redraw gives the same cards.
    const result = cardsFor({ ...input, seen, opening });
    const fresh = Object.entries(result.seen).filter(([key, at]) => at === opening && shown[key] === undefined);
    if (fresh.length > 0) {
      shown = { ...shown, ...Object.fromEntries(fresh) };
      const value = JSON.stringify({ opening, seen: { ...seen, ...shown } });
      await transaction(db, async () => {
        await db.insert(appState).values({ key: KEY, value }).onConflictDoUpdate({ target: appState.key, set: { value } });
      });
    }
    return result.cards;
  };
}
