export interface ToastMessage {
  id: number;
  text: string;
  /** Gives it an Undo button, and more time. */
  undo?: () => void;
  /** Above the form's two buttons. */
  raised?: boolean;
}

let current: ToastMessage | null = null;
let count = 0;
const listeners = new Set<() => void>();

function set(message: ToastMessage | null) {
  current = message;
  for (const listener of listeners) listener();
}

export function showToast(text: string, options: Pick<ToastMessage, "undo" | "raised"> = {}): void {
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
