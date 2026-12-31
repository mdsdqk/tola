import type {
  Card,
  Deductions,
  Holding,
  HoldingInput,
  Member,
  Overview,
  PriceHistory,
  Rate,
  Result,
  Returns,
  Share,
  Summary,
  Valuation,
} from "@tola/core";

export type { Deductions, Holding, Member, Rate, Result, Summary, Valuation };

export interface StoredRate extends Rate {
  id: string;
}

/** A member with what the Members screen and the colour dots need. */
export interface MemberRow extends Member {
  /** Position by creation time, from 0. Picks the member's colour. */
  index: number;
  heldCount: number;
  soldCount: number;
}

/** A holding with its owner and value worked out at the latest rate. */
export interface HoldingRow {
  holding: Holding;
  member: MemberRow;
  valuation: Valuation;
}

export interface Dashboard {
  summary: Summary;
  members: MemberRow[];
  rate: StoredRate | null;
  deductions: Deductions;
  /** Held holdings with no purchase price. */
  noCostCount: number;
}

/** One person's gold, one purity ("22K", or "none") or one kind. */
export interface GoldFilter {
  by: "member" | "purity" | "kind";
  key: string;
}

export interface Household {
  /** Held pieces before the filter. */
  everyPieceCount: number;
  pieces: Holding[];
  members: MemberRow[];
  rate: StoredRate | null;
  stale: boolean;
  overview: Overview;
  priceThirtyDaysAgo: number | null;
  split: Record<GoldFilter["by"], Share[]>;
  /** For the graph and for estimates. */
  history: PriceHistory;
  today: string;
}

export interface PieceDetail extends HoldingRow {
  returns: Returns;
  history: PriceHistory;
}

export type RefreshOutcome =
  | "updated" // a newer rate was saved
  | "unchanged" // the server had nothing newer
  | "skipped" // the server has nothing newer until its next run
  | "failed";

/**
 * Everything the screens may use, exported from src/data/index.ts.
 * Hooks return undefined until their first result, which takes a few milliseconds. Render nothing then, never a spinner.
 * They rerun by themselves when a table they read changes.
 */
export interface DataApi {
  usePortfolioExists(): boolean | undefined;
  useMembers(): MemberRow[] | undefined;
  /** Newest first. */
  useHoldings(status: Holding["status"]): HoldingRow[] | undefined;
  /** null when it doesn't exist or was deleted. */
  useHolding(id: string): HoldingRow | null | undefined;
  /** null when there has never been a rate. */
  useLatestRate(): StoredRate | null | undefined;
  /** The last rate of each day in India, newest first. */
  useRateHistory(days: number): StoredRate[] | undefined;
  useDeductions(): Deductions | undefined;
  useDashboard(): Dashboard | undefined;
  /** The dashboard's figures, for all the gold or for what the filter picks. */
  useHousehold(filter: GoldFilter | null): Household | undefined;
  /** null when it doesn't exist or was deleted. */
  usePiece(id: string): PieceDetail | null | undefined;
  /** The Worth a look cards that are due. The same ones until the app is next opened. */
  worthALook(household: Household): Promise<Card[]>;

  createPortfolio(name: string): Promise<Result<null>>;
  addMember(input: { name: string; relation: string }): Promise<Result<Member>>;
  updateMember(id: string, input: { name: string; relation: string }): Promise<Result<null>>;
  /** Fails with errors.member when the member is self or owns a holding, held or sold. */
  removeMember(id: string): Promise<Result<null>>;
  addHolding(input: HoldingInput): Promise<Result<{ id: string }>>;
  /** Writes only the fields that changed. Kind can't change. */
  updateHolding(id: string, input: HoldingInput): Promise<Result<null>>;
  deleteHolding(id: string): Promise<void>;
  recordSale(id: string, input: { soldOn: unknown; salePricePaise: unknown }): Promise<Result<null>>;
  saveDeductions(input: Record<keyof Deductions, unknown>): Promise<Result<null>>;
  /** Asks the server only when it has something newer. force shortens the wait after a failure. Never throws. */
  refreshRate(options?: { force?: boolean }): Promise<RefreshOutcome>;
}
