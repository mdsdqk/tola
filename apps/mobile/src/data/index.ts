import { randomUUID } from "expo-crypto";

import { createActions } from "./actions";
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

export const useHoldings: DataApi["useHoldings"] = (filter) =>
  useQuery(
    ["holdings", "members", "portfolios", "gold_rates"],
    () => queries.listHoldings(getDb(), filter),
    JSON.stringify(filter),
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
let refresher: DataApi["refreshRate"] | null = null;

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
  return refresher(options);
};
