---
title: Screens
description: What each screen does, with its states and behaviour.
sidebar:
  order: 3
---

The full design, including parts the 0.1 alpha (`spec/0.1-alpha.md`) leaves out. Markup for the unusual states is in the [states template](/templates/states.html).

## Welcome

Route `welcome`. Template [welcome.html](/templates/welcome.html). Creates the portfolio and the `self` member.

### States and behaviour

- One field: name, 1 to 80 characters. "Start" writes the portfolio and the member in one transaction, then replaces this screen with the dashboard so Back doesn't return to it.
- "Restore from a backup" goes to `restore`.
- No mention of accounts beyond one line saying the data stays on this phone.

## Dashboard

Route `(tabs)/index`. Template [dashboard.html](/templates/dashboard.html). Shows the household's totals.

### States

- **Empty**: "No holdings yet" on a plain jewel, and "Add holding", in place of the totals.
- **No rate yet**: only when the app has never been online. The jewel leads with pure gold and says "Value not available yet". The rate row says "Not available offline", with "Try again". Buyback value, gain, Allocation and Breakdown wait for the rate. A household with only manual holdings needs no rate, so it shows values as usual.
- **Old rate**: over 72 hours. Values still show. The rate row becomes a notice with the rate's age and "Try again".
- **Try again, or pull down, and it fails**: "Couldn't get today's rate. Using the one from 1 Dec." If the server has nothing newer: "There's no newer rate yet."
- **Not backed up**: a notice under the rate when there are changes and no backup in the last 7 days, or no backup at all once there are 3 holdings. Dismissing it hides it for a week.

### What each part shows

- **Header**: "N holdings across M members", counting members who own something.
- **Market value**: the total, on [the jewel](/app/styles/#the-jewel), with the pure gold below it.
- **Buyback value and unrealised gain**: side by side. The gain has a sign and a colour.
- **Rate**: the 24K price per gram, with "today", "yesterday" or its age in days, by the date in India. A tap opens [Gold rate](#gold-rate). There's nothing to type.
- **Allocation**: switches between member, purity and kind. Each is a bar split by share, then a row for each part. A tap on a member or a kind opens Holdings with that filter. Purity ends with "No purity" for manual holdings, taken from `byKind`, so every tab adds up to the market value. Kinds are Jewellery, Coins, Bars, Digital gold, SGBs, Manual.
- **Breakdown**: gold value plus manual holdings gives market value. Less estimated deductions, that gives buyback value. Then the cost, how many holdings have none, and the gain. "Change" opens the buyback deductions.
- **Pull down** fetches the rate, the only thing here that can be refreshed.

## Holdings

Route `(tabs)/holdings`. Template [holdings.html](/templates/holdings.html).

### States and behaviour

- A `FlatList` over the full result. There's no paging: a family has hundreds of rows at most.
- The header has the count, the total and "Add holding".
- Each row is 80 points high: picture, name, owner, karat, weight, market value, gain. "No cost" when there's no price. Sold rows show the realised gain and a "Sold" badge.
- The picture follows the type of jewellery, or the kind for everything else. Jewellery with no type shows a cut stone.
- Search filters as you type. "Filter" opens a sheet with member, kinds and status. A badge on the button counts active filters.
- **Empty with filters**: "No holdings match" and "Clear filters".
- Newest first, by `createdAt`, then `id` so the order never jumps.

## Holding

Route `holdings/[id]`. Template [holding.html](/templates/holding.html).

### States and behaviour

- **Missing or deleted**: "This holding isn't here any more." with a way back.
- **Order**: market value, then buyback value and gain side by side, then Cost, Details and Bills. Details include the pure gold.
- **No rate yet**: pure gold in place of the value.
- **Manual**: shows the entered value and when it was last updated. No purity, weights or deduction.
- **No cost**: "No price recorded. Add one to see your gain."
- **Sold**: a "Sold" badge, the sale price in place of market and buyback value, no "Record sale", and a sale card in place of cost and gain.
- **Delete**: confirm with `Alert.alert`: "Delete Wedding necklace and its bills?" Then go back.
- **Add a bill**: choose camera, photos or files. Photos are shrunk first. "Use a JPEG, PNG, WebP or PDF." and "That file is over 5 MB." are the two failures.
- **View a bill**: images open full screen with pinch to zoom. PDFs open in the phone's viewer.
- **Bill file missing**: can happen after a partial restore. Show the row with "File missing" and allow removing it.

## Add or edit holding

Routes `holdings/new` and `holdings/[id]/edit`. Template [holding-form.html](/templates/holding-form.html).

### Fields by kind, in order

| Field | Jewellery | Coin, Bar | Digital | SGB | Other (manual) |
| --- | --- | --- | --- | --- | --- |
| Net gold weight | yes | "Weight" | "Weight" | "Units", 1 unit = 1 g | no |
| Current value | no | no | no | no | yes |
| Purity | all seven | all seven | 999, 995 | 999, not shown | no |
| Type of jewellery | optional | no | no | no | no |
| Name, owner | yes | yes | yes | yes | yes |
| Acquired by | yes | yes | yes | yes | yes |
| Price | yes | yes | yes | yes | yes |
| Date | optional | optional | optional | optional | optional |
| Photo | optional | optional | optional | optional | optional |
| Gross weight, HUID | optional | no | no | no | no |
| Making charges, GST | optional | no | no | no | no |
| Seller, notes | optional | optional | optional | optional | optional |

Price is required for a purchase. Fields that don't apply are removed, not disabled. The last four rows sit in "Bill details", closed at first. Open it when a field inside has an error. Mark Date and Bill details "Optional".

### Behaviour

- Kind comes first, then the fields that change with every piece. People enter 10 to 40 pieces in a sitting.
- Defaults: Jewellery, the `self` member, Purchase, 22K.
- The jewel, market value and buyback value update as you type. With no rate yet, show pure gold instead.
- While the keyboard is open, the save bar shrinks to one row: jewel, market value and "Next". On a 360 × 640 phone, weight and purity must stay reachable.
- "Save and add another" keeps the kind, purity, owner and acquisition, clears the rest and returns to the weight. The header counts how many you've added.
- Purity offers 24K, 22K, 18K and 14K. "More" has the other three.
- Type of jewellery is a row of pictures: necklace, bangle, chain, earrings, ring. A tap picks the picture and fills an empty name. It never replaces a name the user typed.
- The form holds strings. They become integers on save, with `parseDecimal`.
- Validate on save, then on change for fields already showing an error. Scroll to the first error.
- Switching kind keeps the values that still apply.
- Kind can't be changed on edit.
- On edit, write only the fields that changed. Stage 3 depends on it.
- Leaving with unsaved changes asks first. This covers the swipe-down gesture and Android's back button.

## Record sale

Route `holdings/[id]/sale`. Template [holding.html#sale](/templates/holding.html#sale). Date, defaulting to today, and price.

## Members

Route `settings/members`. Template [members.html](/templates/members.html). Opens from Settings. The holding form can also add a member.

### States and behaviour

- The `self` member has a "You" badge, can be renamed, and can't be removed.
- A duplicate name: "Someone in your household already has this name."
- Removing a member with holdings: "Ravi still owns 1 holding. Move or delete it first." with a link to the filtered list. Count sold holdings too, and say so.

## Gold rate

Route `rate`, a form sheet over the dashboard. Template [rate.html](/templates/rate.html). Read only: the rate comes from Tola's server.

### States and behaviour

- The 24K price per gram, and when the rate was set.
- 24K, 22K, 18K and 14K for 1 gram and 10 grams, because shops quote both. They're worked out from the 24K rate.
- Where the rate comes from: "Based on the world gold price with import duty, before GST. Jewellers set their own rates, so a quote can differ." Don't call it an IBJA rate.
- The last 30 days, newest first. Opening the sheet fetches the list. Offline, it shows the rates already on the phone.
- **No rate yet**: "Tola needs the internet once to get the rate", with "Try again".

## Backup

Route `settings/backup`. Template [backup.html](/templates/backup.html).

### States and behaviour

- **First time**: make the recovery code, show it, and ask the user to type back two of its groups before the first backup.
- **After that**: show the last backup and how many changes came after it. The code stays hidden until the user passes the app lock check.
- **Saving**: progress by file, then the share sheet. The app can't tell whether the user really saved the file somewhere, so say "Backup file made", not "You're safe".
- **Failure**: not enough space is the likely one. Clean up the temporary file.

## Restore

Route `restore`. Template [restore.html](/templates/restore.html).

### States and behaviour

- Pick a file, show when and where it was made, ask for the code.
- **Wrong code**: "That code doesn't open this backup." Nothing on the phone has changed.
- **Backup from a newer app**: "Update Tola to open this backup."
- **There's already data here**: say it will be replaced, and offer to back it up first.
- **Success**: go to the dashboard.

## Settings

Route `(tabs)/settings`. Template [settings.html](/templates/settings.html). Members, backup, app lock, buyback deductions, and from stage 2 the account.

### States and behaviour

- Deductions are percentages with up to 2 decimals, 0 to 100, saved together.
- Turning on the app lock asks for it once, to prove it works. If the phone has no screen lock, explain that one is needed.

## Recovery

Shown only when the database won't open or a migration fails. It has no template.

### What it must offer

- "Your data is still on this phone. Tola couldn't open it."
- Share the raw database file, so nothing is trapped.
- Try again, and restore from a backup.
- Never a "reset" button as the main action.

## Account, sync and sharing

Stages 2 to 4. Templates [signup.html](/templates/signup.html) and [login.html](/templates/login.html).

### What they must cover

- **Account**: last cloud backup, log out (keeps local data), delete account (asks for the password, and says what's deleted).
- **Turning on sync**: a clear statement that the server can read synced data, and one button.
- **Sync status**: last synced, changes waiting, and a list of rejected changes with what the user had typed.
- **People**: names, roles, pending invites. Viewers see no edit buttons anywhere.
- **Removed from a portfolio**: "Asha stopped sharing this portfolio with you." after its data is deleted.
