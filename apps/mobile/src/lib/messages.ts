import type { Errors } from "@tola/core";

/** The first message for a field, as a sentence: "can't be blank" becomes "Can't be blank". */
export function fieldMessage(errors: Errors, field: string): string | undefined {
  const message = errors[field]?.[0];
  return message ? message.charAt(0).toUpperCase() + message.slice(1) : undefined;
}
