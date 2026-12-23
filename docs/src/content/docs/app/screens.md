---
title: Screens
description: What each screen does. States and behaviour are hidden until you want them.
sidebar:
  order: 3
---

Work out each screen's states from the requirements and the template first. Then open the blocks and compare. Markup for the unusual states is in the [states template](/templates/states.html).

## Welcome

Route `welcome`. Template [welcome.html](/templates/welcome.html). Creates the portfolio and the `self` member.

<details>
<summary>States and behaviour</summary>

- One field: name, 1 to 80 characters. "Start" writes the portfolio and the member in one transaction, then replaces this screen with the dashboard so Back doesn't return to it.
- "Restore from a backup" goes to `restore`.
- No mention of accounts beyond one line saying the data stays on this phone.

</details>

## Dashboard

Route `(tabs)/index`. Template [dashboard.html](/templates/dashboard.html). Shows the [summary](/api/objects/#summary).

<details>
<summary>States</summary>

- **Empty**: "No holdings yet" on a plain jewel, and "Add holding", in place of the totals.
- **No rate**: net holdings and buyback value show "n/a" with "Enter today's rate to see values", linking to Gold rate. Pure gold still shows.
- **Stale rate**: the rate's label shows its age, and a notice says "Values use a rate from 4 days ago."
- **Some unvalued**: "Excludes N holdings with no value" under the jewel.
- **Not backed up**: a notice when there are changes and no backup in the last 7 days, or no backup at all once there are 3 holdings. Dismissing it hides it for a week.

</details>

<details>
<summary>What each part shows</summary>

- **Header**: "N holdings across M members", counting members who own something.
- **Net holdings**: the total market value, on [the jewel](/app/styles/#the-jewel), with the pure gold below it.
- **Breakdown**: gold value plus manual holdings, less deductions, gives buyback value.
- **Unrealised gain**: with a sign and a colour. The note gives the cost it's measured against, and how many holdings have no cost.
- **Members**: one bar split by share, then a row per member. A tap opens Holdings filtered to them.
- **Allocation**: switches between purity and kind. Purity is hidden when empty. Kinds are Jewellery, Coins, Bars, Digital gold, SGBs, Manual.
- **Pull down** refreshes the rate, the only thing here that can be refreshed.

</details>

## Holdings

Route `(tabs)/holdings`. Template [holdings.html](/templates/holdings.html).

<details>
<summary>States and behaviour</summary>

- A `FlatList` over the full result. There's no paging: a family has hundreds of rows at most.
- Each row: name, karat badge, kind, owner, weight, market value, gain. "No cost" when there's no price. Sold rows show the realised gain and a "Sold" badge.
- Search filters as you type. "Filter" opens a sheet with member, kinds and status. A badge on the button counts active filters.
- **Empty with filters**: "No holdings match" and "Clear filters".
- Newest first, by `createdAt`, then `id` so the order never jumps.

</details>

## Holding

Route `holdings/[id]`. Template [holding.html](/templates/holding.html).

<details>
<summary>States and behaviour</summary>

- **Missing or deleted**: "This holding isn't here any more." with a way back.
- **Manual**: shows the entered value and when it was last updated. No purity, weights or deduction.
- **No cost**: "No price recorded. Add one to see your gain."
- **Sold**: a "Sold" badge, no "Record sale", and a sale card in place of cost and gain.
- **Delete**: confirm with `Alert.alert`: "Delete Wedding necklace and its bills?" Then go back.
- **Add a bill**: choose camera, photos or files. Photos are shrunk first. "Use a JPEG, PNG, WebP or PDF." and "That file is over 5 MB." are the two failures.
- **View a bill**: images open full screen with pinch to zoom. PDFs open in the phone's viewer.
- **Bill file missing**: can happen after a partial restore. Show the row with "File missing" and allow removing it.

</details>

## Add or edit holding

Routes `holdings/new` and `holdings/[id]/edit`. Template [holding-form.html](/templates/holding-form.html).

<details>
<summary>Fields by kind</summary>

| Field | Jewellery | Coin, Bar | Digital | SGB | Other (manual) |
| --- | --- | --- | --- | --- | --- |
| Name, owner | yes | yes | yes | yes | yes |
| Purity | all seven | all seven | 999, 995 | 999, not shown | no |
| Gross weight | optional | no | no | no | no |
| Net gold weight | yes | "Weight" | "Weight" | "Units", 1 unit = 1 g | no |
| HUID | optional | no | no | no | no |
| Current value | no | no | no | no | yes |
| Acquired by, date | yes | yes | yes | yes | yes |
| Price | yes | yes | yes | yes | yes |
| Making charges, GST | yes | no | no | no | no |
| Seller, notes | yes | yes | yes | yes | yes |

Fields that don't apply are removed, not disabled.

</details>

<details>
<summary>Behaviour</summary>

- Defaults: Jewellery, the `self` member, Purchase, 22K.
- The jewel, market value and buyback value update as you type.
- "Save and add another" keeps the owner and clears the rest. The header counts how many you've added.
- Purity offers 24K, 22K, 18K and 14K. "More" has the other three.
- Gross weight, HUID, making charges, GST, seller, notes and the photo sit in "Bill details", closed at first. Open it when a field inside has an error.
- The form holds strings. They become integers on save, with `parseDecimal`.
- Validate on save, then on change for fields already showing an error. Scroll to the first error.
- Switching kind keeps the values that still apply.
- Kind can't be changed on edit.
- On edit, write only the fields that changed. Stage 3 depends on it.
- Leaving with unsaved changes asks first. This covers the swipe-down gesture and Android's back button.

</details>

## Record sale

Route `holdings/[id]/sale`. Template [holding.html#sale](/templates/holding.html#sale). Date, defaulting to today, and price.

## Members

Route `(tabs)/members`. Template [members.html](/templates/members.html).

<details>
<summary>States and behaviour</summary>

- The `self` member has a "You" badge, can be renamed, and can't be removed.
- A duplicate name: "Someone in your household already has this name."
- Removing a member with holdings: "Ravi still owns 1 holding. Move or delete it first." with a link to the filtered list. Count sold holdings too, and say so.

</details>

## Gold rate

Route `settings/rate`. Template [rate.html](/templates/rate.html).

<details>
<summary>States and behaviour</summary>

- One input, rupees per gram of 24K, prefilled with the latest rate.
- If a new rate is more than 20% away from the last one, ask "Is this per gram?" People type the 10 g price.
- History lists the last 30 rates and where each came from.
- From milestone 7, "Get today's rate" fetches one. A failure says "Couldn't get a new rate." and leaves the current one in place.

</details>

## Backup

Route `settings/backup`. Template [backup.html](/templates/backup.html).

<details>
<summary>States and behaviour</summary>

- **First time**: make the recovery code, show it, and ask the user to type back two of its groups before the first backup.
- **After that**: show the last backup and how many changes came after it. The code stays hidden until the user passes the app lock check.
- **Saving**: progress by file, then the share sheet. The app can't tell whether the user really saved the file somewhere, so say "Backup file made", not "You're safe".
- **Failure**: not enough space is the likely one. Clean up the temporary file.

</details>

## Restore

Route `restore`. Template [restore.html](/templates/restore.html).

<details>
<summary>States and behaviour</summary>

- Pick a file, show when and where it was made, ask for the code.
- **Wrong code**: "That code doesn't open this backup." Nothing on the phone has changed.
- **Backup from a newer app**: "Update Tola to open this backup."
- **There's already data here**: say it will be replaced, and offer to back it up first.
- **Success**: go to the dashboard.

</details>

## Settings

Route `(tabs)/settings`. Template [settings.html](/templates/settings.html). Gold rate, backup, app lock, buyback deductions, and from stage 2 the account.

<details>
<summary>States and behaviour</summary>

- Deductions are percentages with up to 2 decimals, 0 to 100, saved together.
- Turning on the app lock asks for it once, to prove it works. If the phone has no screen lock, explain that one is needed.

</details>

## Recovery

Shown only when the database won't open or a migration fails. It has no template.

<details>
<summary>What it must offer</summary>

- "Your data is still on this phone. Tola couldn't open it."
- Share the raw database file, so nothing is trapped.
- Try again, and restore from a backup.
- Never a "reset" button as the main action.

</details>

## Account, sync and sharing

Stages 2 to 4. Templates [signup.html](/templates/signup.html) and [login.html](/templates/login.html). The rest is yours to design.

<details>
<summary>What they must cover</summary>

- **Account**: last cloud backup, log out (keeps local data), delete account (asks for the password, and says what's deleted).
- **Turning on sync**: a clear statement that the server can read synced data, and one button.
- **Sync status**: last synced, changes waiting, and a list of rejected changes with what the user had typed.
- **People**: names, roles, pending invites. Viewers see no edit buttons anywhere.
- **Removed from a portfolio**: "Asha stopped sharing this portfolio with you." after its data is deleted.

</details>
