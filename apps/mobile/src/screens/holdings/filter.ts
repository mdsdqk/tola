import type { HoldingRow } from "@/data";

export interface ListFilter {
  /** null means everyone. */
  memberId: string | null;
  search: string;
}

export const EVERYONE: ListFilter = { memberId: null, search: "" };

/** Up to this many pieces fit in a glance, so there's no search box. */
const SEARCH_ABOVE = 8;

export function visibleRows(rows: HoldingRow[], { memberId, search }: ListFilter): HoldingRow[] {
  const wanted = search.trim().toLocaleLowerCase();
  return rows.filter(
    ({ holding }) =>
      (memberId === null || holding.memberId === memberId) &&
      (wanted === "" || holding.name.toLocaleLowerCase().includes(wanted)),
  );
}

export function showsSearch(rows: HoldingRow[], filter: ListFilter): boolean {
  return rows.length > SEARCH_ABOVE || filter.search !== "";
}

/**
 * The filter to use once the list has changed. Adding or changing a piece shows everyone
 * again, so a piece given to someone else can't seem to have vanished.
 */
export function filterAfterChange(before: HoldingRow[], after: HoldingRow[], filter: ListFilter): ListFilter {
  const known = new Map(before.map(({ holding }) => [holding.id, holding.updatedAt]));
  const saved = after.some(({ holding }) => known.get(holding.id) !== holding.updatedAt);
  return saved ? EVERYONE : filter;
}
