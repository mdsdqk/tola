import { randomUUID } from "expo-crypto";

import { createActions } from "./actions";
import { createCardDeck } from "./card-deck";
import { getDb } from "./database";
import * as queries from "./queries";
import { createRefresher } from "./rates";
import type { DataApi } from "./types";
import { useQuery } from "./use-query";

export { DatabaseProvider, type DatabaseProviderProps } from "./database";
export type * from "./types";

const now = () => new Date().toISOString();

export const usePortfolioExists: DataApi["usePortfolioExists"] = () =>
  useQuery(["portfolios"], () => queries.portfolioExists(getDb()));

export const useMembers: DataApi["useMembers"] = () =>
  useQuery(["members", "holdings"], () => queries.listMembers(getDb()));

export const useHoldings: DataApi["useHoldings"] = (status) =>
  useQuery(
    ["holdings", "members", "portfolios", "gold_rates"],
    () => queries.listHoldings(getDb(), status),
    status,
  );

export const useHolding: DataApi["useHolding"] = (id) =>
  useQuery(
    ["holdings", "members", "portfolios", "gold_rates"],
    () => queries.getHolding(getDb(), id),
    id,
  );

export const useLatestRate: DataApi["useLatestRate"] = () =>
  useQuery(["gold_rates"], () => queries.latestRate(getDb()));

export const useRateHistory: DataApi["useRateHistory"] = (days) =>
  useQuery(["gold_rates"], () => queries.rateHistory(getDb(), days, now()), String(days));

export const useDeductions: DataApi["useDeductions"] = () =>
  useQuery(["portfolios"], () => queries.getDeductions(getDb()));

export const useDashboard: DataApi["useDashboard"] = () =>
  useQuery(["holdings", "members", "portfolios", "gold_rates"], () => queries.dashboard(getDb()));

const HOUSEHOLD_TABLES = ["holdings", "members", "portfolios", "gold_rates", "daily_rates"];

export const useHousehold: DataApi["useHousehold"] = (filter) =>
  useQuery(
    HOUSEHOLD_TABLES,
    () => queries.getHousehold(getDb(), filter, now()),
    filter ? `${filter.by}:${filter.key}` : "",
  );

export const usePiece: DataApi["usePiece"] = (id) =>
  useQuery(HOUSEHOLD_TABLES, () => queries.getPiece(getDb(), id, now()), id);

// Kept for the life of the app: a new one would move on to the next set.
let deck: ReturnType<typeof createCardDeck> | null = null;

export const worthALook: DataApi["worthALook"] = ({ pieces, rate, stale, priceThirtyDaysAgo, history, today }) => {
  deck ??= createCardDeck({ db: getDb(), now });
  return deck({ pieces, rate: stale ? null : rate, priceThirtyDaysAgo, history, today });
};

const actions = () => createActions({ db: getDb(), now, newId: randomUUID });

export const createPortfolio: DataApi["createPortfolio"] = (name) => actions().createPortfolio(name);
export const addMember: DataApi["addMember"] = (input) => actions().addMember(input);
export const updateMember: DataApi["updateMember"] = (id, input) => actions().updateMember(id, input);
export const removeMember: DataApi["removeMember"] = (id) => actions().removeMember(id);
export const addHolding: DataApi["addHolding"] = (input) => actions().addHolding(input);
export const updateHolding: DataApi["updateHolding"] = (id, input) => actions().updateHolding(id, input);
export const deleteHolding: DataApi["deleteHolding"] = (id) => actions().deleteHolding(id);
export const recordSale: DataApi["recordSale"] = (id, input) => actions().recordSale(id, input);
export const saveDeductions: DataApi["saveDeductions"] = (input) => actions().saveDeductions(input);

// Kept for the life of the app, so that calls made together share one request.
let refresher: ReturnType<typeof createRefresher> | null = null;

export const refreshRate: DataApi["refreshRate"] = async (options) => {
  try {
    refresher ??= createRefresher({
      db: getDb(),
      fetch,
      now,
      url: process.env.EXPO_PUBLIC_API_URL || "http://localhost:8787",
    });
  } catch {
    return "failed";
  }
  // On its own: nobody should wait for past days to see today's price.
  void refresher.refreshHistory();
  return refresher.refreshRate(options);
};
