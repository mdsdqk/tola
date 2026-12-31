let landed: string | null = null;

/** A piece that was just saved or brought back, for the list to point out once. */
export function setLanded(id: string): void {
  landed = id;
}

export function takeLanded(): string | null {
  const id = landed;
  landed = null;
  return id;
}
