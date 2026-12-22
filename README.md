# Tola

**Tola** is a local-first gold portfolio tracker for Indian households. It records every piece by purity and weight, shows who owns it, and values it at the day's rate. No account needed.

**Status:** Under development. App coming soon.

[Roadmap](#roadmap) · [Privacy by stage](#privacy-by-stage) · [Documentation](#documentation) · [Development](#development) · [Licence](#licence)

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

The product spec, architecture notes and test cases will be added here as they're ready.

## Development

Tola is being built with Expo and SQLite on the phone. The server for the later stages will use Hono on Cloudflare Workers, with Postgres. Setup instructions will arrive with the app code.

## Licence

[AGPL-3.0](LICENSE)
