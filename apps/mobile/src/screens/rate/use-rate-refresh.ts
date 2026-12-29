import { useCallback, useState } from "react";

import { refreshRate, type RefreshOutcome, type StoredRate } from "@/data";

import { rateMessage } from "./rate-message";

/** A refresh the person asked for: by pulling down, or with "Try again". */
export function useRateRefresh(rate: StoredRate | null) {
  const [refreshing, setRefreshing] = useState(false);
  const [last, setLast] = useState<{ outcome: RefreshOutcome; rateId: string | undefined } | null>(null);

  async function refresh() {
    setRefreshing(true);
    const outcome = await refreshRate({ force: true });
    setLast({ outcome, rateId: rate?.id });
    setRefreshing(false);
  }

  const clear = useCallback(() => setLast(null), []);
  // A newer rate, however it arrived, makes the message out of date.
  const message = last && last.rateId === rate?.id ? rateMessage(last.outcome, rate) : null;

  return { refreshing, message, refresh: () => void refresh(), clear };
}
