export interface ToastMessage {
  id: number;
  text: string;
  /** Gives it an Undo button, and more time. */
  undo?: () => void;
}

/** Keeps a name in Urdu from turning the words after it around. */
export const isolate = (name: string) => `\u2068${name}\u2069`;

let current: ToastMessage | null = null;
let count = 0;
const listeners = new Set<() => void>();

function set(message: ToastMessage | null) {
  current = message;
  for (const listener of listeners) listener();
}

export function showToast(text: string, options: Pick<ToastMessage, "undo"> = {}): void {
  count += 1;
  set({ id: count, text, ...options });
}

/** With an id, only if that one is still showing. */
export function hideToast(id?: number): void {
  if (id === undefined || current?.id === id) set(null);
}

export const toastStore = {
  get: () => current,
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
