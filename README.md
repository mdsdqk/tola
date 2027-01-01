# Tola

**Tola** is a local-first gold portfolio tracker for Indian households. It records every piece by purity and weight, shows who owns it, and values it at the day's rate. No account needed.

**Status:** 0.1 alpha, in development. It keeps records on one phone and has no backup yet, so don't rely on it as your only record.

[Download](#download) · [Roadmap](#roadmap) · [Privacy by stage](#privacy-by-stage) · [Documentation](#documentation) · [Development](#development) · [Licence](#licence)

## Download

Get the Android app from the [latest release](https://github.com/mdsdqk/tola/releases/latest): open `tola-<version>.apk` on your phone. The `.aab` file is for Google Play, and phones can't open it. [What changed](CHANGELOG.md)

## Roadmap

| Stage | What you get |
| --- | --- |
| 1. Local | The whole app on one phone, with an encrypted backup file you can save anywhere |
| 2. Backup | An optional account, with encrypted backups in the cloud |
| 3. Sync | The same portfolio on several of your own devices |
| 4. Sharing | Family members view or edit from their own accounts |


## Privacy by stage

| Stage | What the server holds | Can the server read it? |
| --- | --- | --- |
| 1. Local | Nothing. Fetching a gold rate sends no personal data. | No |
| 2. Backup | Encrypted backups | No. The key never leaves your phone. |

## Documentation

- [What it does](docs/src/content/docs/product/requirements.md), the [roadmap](docs/src/content/docs/product/roadmap.md) and a [gold primer](docs/src/content/docs/product/gold-primer.md)
- [What's in the 0.1 alpha](spec/0.1-alpha.md)
- [Screens](docs/src/content/docs/app/screens.md) and [styles and formats](docs/src/content/docs/app/styles.md)
- [Design brief](design/brief.md)
- [Test cases](spec/vectors) for parsing, validation and valuation

## Development

The app is Expo and SQLite. The rate server is Hono on Cloudflare Workers. You need Node 24 and pnpm.

```sh
pnpm install
pnpm test
pnpm api      # rate server on http://localhost:8787
pnpm mobile   # Expo dev server
```

The rate server starts with no rate. Open `http://localhost:8787/__scheduled` once to fetch today's.

On an Android emulator, run `adb reverse tcp:8787 tcp:8787` so the app can reach the rate server. For a phone, set `EXPO_PUBLIC_API_URL` to the server's address.

## Licence

[AGPL-3.0](LICENSE)
