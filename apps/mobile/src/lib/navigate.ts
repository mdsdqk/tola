import { type Href, router } from "expo-router";

import { once } from "./once";

/** Opens a screen. Use this and not router.push, which opens it once for every tap. */
export const open = once((href: Href) => router.push(href));

/** Leaves a screen. `fallback` is for one that was opened directly, with nothing behind it. */
export const close = once((fallback: Href = "/") => {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
});
