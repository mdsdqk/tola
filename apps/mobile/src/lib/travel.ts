export interface Place {
  x: number;
  y: number;
  size: number;
}

let from: { id: string; place: Place } | null = null;

/** Where a piece's picture was on the screen when it was tapped. */
export function leaveFrom(id: string, place: Place): void {
  from = { id, place };
}

/** Once only: opening the same piece another way has nowhere to travel from. */
export function arriveFrom(id: string): Place | null {
  const place = from?.id === id ? from.place : null;
  from = null;
  return place;
}
