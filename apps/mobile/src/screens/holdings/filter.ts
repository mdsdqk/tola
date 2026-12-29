import { KINDS, type Kind } from "@tola/core";

import type { HoldingsFilter } from "@/data";

export const DEFAULT_FILTER: HoldingsFilter = {
  search: "",
  memberId: null,
  kinds: [],
  status: "held",
};

export function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function isKind(value: string): value is Kind {
  return (KINDS as readonly string[]).includes(value);
}

function isStatus(value: string): value is HoldingsFilter["status"] {
  return value === "held" || value === "sold" || value === "all";
}

/** Incoming tab params replace the whole filter. Unspecified parts go back to the defaults. */
export function filterFromParams(params: {
  memberId?: string;
  kind?: string;
  status?: string;
}): HoldingsFilter {
  const kind = params.kind && isKind(params.kind) ? params.kind : undefined;
  const status = params.status && isStatus(params.status) ? params.status : "held";
  return {
    search: "",
    memberId: params.memberId ? params.memberId : null,
    kinds: kind ? [kind] : [],
    status,
  };
}

export function hasIncomingFilter(params: {
  memberId?: string;
  kind?: string;
  status?: string;
}): boolean {
  return Boolean(params.memberId || params.kind || params.status);
}

/** Search is separate. Status counts only when it isn't Held. */
export function activeFilterCount(filter: HoldingsFilter): number {
  return (filter.memberId ? 1 : 0) + filter.kinds.length + (filter.status !== "held" ? 1 : 0);
}

export function filtersAreActive(filter: HoldingsFilter): boolean {
  return filter.search.trim() !== "" || activeFilterCount(filter) > 0;
}
