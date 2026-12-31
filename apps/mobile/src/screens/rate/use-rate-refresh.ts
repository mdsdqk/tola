import { useRef, useState } from "react";

import { refreshRate, type StoredRate } from "@/data";
import { showToast } from "@/lib/toast";

import { rateMessage } from "./rate-message";

/** "Try again", which says how it went. */
export function useRateRefresh(rate: StoredRate | null) {
  const [refreshing, setRefreshing] = useState(false);
  const lock = useRef(false);

  async function refresh() {
    if (lock.current) return;
    lock.current = true;
    setRefreshing(true);
    showToast(rateMessage(await refreshRate({ force: true }), rate));
    setRefreshing(false);
    lock.current = false;
  }

  return { refreshing, refresh: () => void refresh() };
}
