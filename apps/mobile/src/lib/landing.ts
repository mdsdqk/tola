let landed: string | null = null;

/** A piece that was just saved or brought back, for the list to point out once. */
export function setLanded(id: string): void {
  landed = id;
}

let owner: string | null = null;

/** The member whose pieces Holdings should show when it next opens. */
export function setShownOwner(memberId: string): void {
  owner = memberId;
}

export function takeShownOwner(): string | null {
  const id = owner;
  owner = null;
  return id;
}

export function takeLanded(): string | null {
  const id = landed;
  landed = null;
  return id;
}
