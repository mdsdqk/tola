# Tola

A local-first gold tracker for Indian households. `docs/src/content/docs/product/requirements.md` says what it has to do. `spec/0.1-alpha.md` is the current scope.

## Layout

```text
apps/mobile      Expo app (SDK 58). Read apps/mobile/AGENTS.md before using any Expo API
apps/api         Rate server: Hono on Cloudflare Workers
apps/web         Website, invite form and privacy policy, on a Worker of its own
packages/core    Validation, valuation, formats. Pure functions
spec/vectors     Test cases. They win over any document
design/          Brief, board and the script that renders the jewels
docs/public/templates   Phone-width HTML pictures of every screen, and tokens.json
docs/src/content/docs/app   Screen, style and format rules
```

## Rules

- Money is integer paise (`...Paise`), weight is integer milligrams (`...Mg`), percentages are basis points (`...Bps`). Never use floating point for either. Round once, at the last step. The one exception is solving XIRR, inside `returns.ts`, which can't be done in whole numbers.
- `packages/core` has no I/O, no clock and no dependencies. Today's date and the current time are arguments.
- Screens contain no SQL and no arithmetic on money or weight. They call `src/data` and `@tola/core`.
- All writes go through `write()` in `apps/mobile/src/data/write.ts`.
- Rows are never deleted. Set `deleted_at`, and filter on it in `queries.ts`.
- Users never type a gold rate. Never call the rate an IBJA rate.
- Labels use everyday words: "Paid", "Returns", "Originally paid". No "pure gold", "unrealised gain", "market value" or "buyback value" on screen. XIRR is the one exception, with an i button. Gains always carry a sign, an arrow or a word. The agreed wording is in `docs/src/content/docs/app/screens.md`.
- Colours, sizes and fonts come from `src/theme`. No hex values in screens.
- Anything you tap is at least 48 dp high. Icon-only buttons have an `accessibilityLabel`.
- No holdings, names or values in logs or analytics.
- File names are kebab-case. One named export per component. TypeScript strict, no `any`, no non-null `!` where a check would do.
- Comments say why, not what. No comment that only repeats the code.

## Commands

```sh
pnpm test          # every package
pnpm typecheck
pnpm api           # rate server on http://localhost:8787
pnpm mobile        # Expo dev server
```
