import { open } from "./navigate";

let owner: string | null = null;

/** The person the current tab is showing, so that adding starts with them. Null for everyone. */
export function setAddOwner(memberId: string | null): void {
  owner = memberId;
}

export function addGold(memberId: string | null = owner): void {
  open(memberId ? { pathname: "/holdings/new", params: { owner: memberId } } : "/holdings/new");
}
