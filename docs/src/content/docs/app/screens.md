---
title: Screens
description: What each screen does, with its states and behaviour.
sidebar:
  order: 3
---

The full design, including parts the 0.1 alpha (`spec/0.1-alpha.md`) leaves out. The dashboard, holdings, holding, form and gold rate sections are what 0.1.1 does. Bills, photos, backup, restore and the app lock aren't built yet. The older HTML templates don't match. Markup for the unusual states is in the [states template](/templates/states.html).

## Welcome

Route `welcome`. Template [welcome.html](/templates/welcome.html). Creates the portfolio and the `self` member.

### States and behaviour

- One field: name, 1 to 80 characters. "Start" writes the portfolio and the member in one transaction, then replaces this screen with the dashboard so Back doesn't return to it.
- "Restore from a backup" goes to `restore`.
- No mention of accounts beyond one line saying the data stays on this phone.

## Dashboard

Route `(tabs)/index`. Shows what the household's gold is worth, and why.

### What each part shows, in order

- **The jewel** fills the top of the screen, wider than the phone. Inside it: the heading, the total, the weight, and the change since yesterday in rupees and per cent.
- **The heading is the filter.** It says "Your gold", with a chevron. A tap opens a sheet to pick one member, purity or kind. It then says "Asha's gold", "22K gold" or "Coins", in the same place and style, and the chevron becomes a ✕ that clears it.
- **A filter changes everything below it**: total, weight, change, returns, graph and cards. A member also changes the jewel's colour.
- **When the jewel has scrolled away**, a bar at the top holds the same heading, the same ✕ and the total. It's there with or without a filter.
- **Paid, Returns, XIRR**: bought pieces only. Returns has a sign, a colour and a percentage. XIRR has an i button. It shows a dash until something has been held for a year.
- **One note under them**, only when true: how much of the total is gifts and inheritance, and how many prices are estimated. They share one line and one i button. "about" goes on Returns too when any of Paid is estimated.
- **Over time**: 1 year, 5 years or all, with a dot for each piece. Sliding along it reads out the value. Pieces with no date are counted from the start, and it says so.
- **Rate**: 24K today, with the last 30 days as a line. Opens [Gold rate](#gold-rate).
- **Worth a look**: up to three facts about this household's gold. See below.
- **How it's split**: by person, purity or type. A tap on a row filters by it. A tab that would have only one row is left out.

### Worth a look

Each time the app is opened, or reopened after a few hours, it moves on to the next set, so the same card doesn't sit there for weeks. A set has one card of each type below, and picks the ones shown longest ago.

- **From the pieces**: how many times its cost a piece is now worth, the most valuable, the heaviest, the longest in the family, the last one added.
- **From the price**: what the last 30 days did to your gold, and what ₹1,000 of gold from an earlier year is worth now.
- **Timely**: the anniversary of getting a piece. It's shown once in the two weeks before, then again only on the day, when it leads. It reads "8 Jan", "7 years since you got it".
- A card is a true statement about their own gold or the price. No tips, targets, streaks, badges or offers.
- After a fall, cards say so plainly. A card that has nothing true to say isn't shown.

### States

- **Empty**: a plain jewel, "Your family's gold, in one place", "Add your first piece", and today's rate. No tab-bar button, so there's one thing to do.
- **One piece, or one member**: the jewel takes that member's colour, and the split is left out.
- **Only gifts**: "Value when received" and "Grown by" replace Paid, Returns and XIRR. With no dates either, one line says the year is enough to see growth.
- **No rate yet**: the total weight leads, the split goes by weight, and a notice says the internet is needed once, with "Try again". Returns, graph and cards wait.
- **Price from an earlier day, up to 72 hours old**: the rate row says "24K on 26 Dec", and "at the price from 26 Dec" replaces the change since yesterday.
- **Older than 72 hours**: a notice with "Try again" takes the place of the rate row: "Using the price from 26 Dec", "Tola couldn't get a newer one." It opens the rate sheet. Worth a look is left out, because nearly every card depends on the price.
- **Try again fails**: "Couldn't get a newer price. Using the one from 26 Dec." It doesn't blame the internet, because the server can fail too.
- **Getting the price**: when the app opens and when it comes back to the front. After a failure it tries once more, about a minute later. There's no pull to refresh, because the server says when a newer price will be ready.
- **₹1 crore or more**: smaller figures, so the total stays inside the jewel.
- **Not backed up**: a notice when there are changes and no backup in the last 7 days, or no backup at all once there are 3 holdings. Dismissing it hides it for a week.

## Holdings

Route `(tabs)/holdings`.

### States and behaviour

- The total, weight and number of pieces, then a chip for everyone and one for each member. The chosen chip is always in view. A dashboard filter doesn't carry over here, and nothing filters this list out of sight.
- Each row: picture in the owner's colour, name, weight, purity, owner, worth now, and the return in per cent. A gift or inherited piece says so instead. "about" marks an estimate, and "Price not added" means there's neither a price nor a date to estimate from. With no rate yet, the right side is empty.
- Search appears once there are more than 8 pieces, and stays while it has text in it. Choosing another person clears it.
- **Nothing for this member**: "Ravi has nothing here yet" and "Add gold for Ravi".
- **Empty**: "Nothing added yet" and "Add your first piece".
- **No search match**: "No piece has that name".
- **Sold pieces** sit behind a quiet "Sold (2)" row at the end, hidden when there are none.
- After saving, the list opens with every member shown and the new piece landing at the top.
- Newest first, by `createdAt`, then `id` so the order never jumps.
- A second tap while a screen is opening does nothing.

## Holding

Route `holdings/[id]`.

### States and behaviour

- **Top**: the piece's jewel, its name, what it's worth, its weight and purity. The jewel travels from its row, and light passes over it once. It doesn't spin or zoom.
- **Bought**: Originally paid, Returns, XIRR. With an estimated price the first reads "Estimated", and its i button shows the sum: the average price then, times the weight.
- **Gift or inherited**: Value when received, and Grown by.
- **Where your money went**: gold, making charges and GST, adding up to what was paid, then one sentence: "The gold itself grew ₹68,623. Making charges and GST took ₹6,861, which leaves you ₹61,762 up."
  - With only a total and a day or month, it works out the gold from the price then, and calls the rest "Making charges, GST and any stones". A year alone is too rough for this.
  - Before July 2017 it says "Tax", because GST didn't exist.
- Money here is always in full rupees, never ₹1.38L.
- **Details**: how and when you got it, purity, owner, and later bills, HUID, seller and notes.
- **One quiet line**: "A jeweller might pay about ₹1,01,965 for it today."
- **Delete** happens at once, with "Undo" for a few seconds.
- **Missing or deleted**: "This piece isn't here any more." with a way back.
- **Sold**: the sale price and date in place of today's worth.
- **Bills**: choose camera, photos or files. Photos are shrunk first. "Use a JPEG, PNG, WebP or PDF." and "That file is over 5 MB." are the two failures. A file missing after a partial restore shows "File missing" and can be removed.

## Add or edit holding

Routes `holdings/new` and `holdings/[id]/edit`.

### Order

1. **What is it?** Jewellery, Coin, Bar, Digital gold, Gold bond, Something else.
2. **Which kind of jewellery?** Only for jewellery: necklace, bangle, chain, earrings, ring, other. Never show these beside the six kinds above.
3. **The form**: name, already filled from the choice, then weight, purity, whose it is, how you got it, when, and what you paid.

### Fields by kind

| Field | Jewellery | Coin, Bar | Digital | Gold bond | Something else |
| --- | --- | --- | --- | --- | --- |
| Weight | gold only, without stones | yes | yes | "Units", 1 unit = 1 g | no |
| What it's worth now | no | no | no | no | yes |
| Purity | all seven | all seven | 999, 995 | 999, not shown | no |
| Name, owner, how you got it | yes | yes | yes | yes | yes |
| When: day, month, year, not sure | optional | optional | optional | optional | optional |
| What you paid, if bought | optional | optional | optional | optional | optional |
| Making charges, GST, if bought | optional | optional | optional | no | no |
| Photo, seller, notes | optional | optional | optional | optional | optional |
| Gross weight, HUID | optional | no | no | no | no |

### Behaviour

- Only the weight (or the value, for Something else) has to be typed.
- It starts with the person the dashboard or Holdings is filtered to, or with you.
- The year is typed, and the month is picked from a sheet.
- Nothing about today's value appears while adding. With a date and no price, one box says what the app will use: "If you don't remember, we'll use about ₹10,178". Its i button names the month, even for an exact date, because prices are monthly averages.
- Purity offers 24K, 22K, 18K and 14K. "Other purities" shows all seven.
- Making charges and GST open from one link under the price.
- "Save" is the main button and goes to Holdings. "Save and add another" is second. It keeps the owner, purity and how you got it, and counts how many you've added.
- The form holds strings. They become integers on save, with `parseDecimal`. Check on save, scroll to the first error, and clear an error as soon as its field changes.
- Errors say what to do: "Use a number with up to 3 decimals, like 10.5", "That date hasn't come yet", "Add the year, or choose Not sure", "These can't be more than what you paid", "That's over 100 kg. Check the weight.", "That's over ₹100 crore. Check the amount." Focus moves to the first field with an error
- Kind can't be changed on edit. The kind of jewellery can. On edit, write only the fields that changed. Stage 3 depends on it.
- Leaving with something typed asks first, even after going back to change the kind. This covers the swipe-down gesture and Android's back button.
- Save works once, however often it's tapped.

## Record sale

Route `holdings/[id]/sale`. Template [holding.html#sale](/templates/holding.html#sale). Date, defaulting to today, and price.

## Members

Route `settings/members`. Template [members.html](/templates/members.html). Opens from Settings. The holding form can also add a member.

### States and behaviour

- The `self` member has a "You" badge, can be renamed, and can't be removed.
- A duplicate name: "Someone in your household already has this name."
- Removing a member with holdings: "Ravi still owns 1 holding. Move or delete it first." with a link to the filtered list. Count sold holdings too, and say so.

## Gold rate

Route `rate`, a small sheet over the dashboard on both Android and iPhone. It's never a full page, and dragging it down closes it. Read only: the rate comes from Tola's server.

### States and behaviour

- The 24K price per gram, and the change since yesterday.
- The last 30 days as a line.
- 24K, 22K, 18K and 14K for 1 gram and 10 grams, because shops quote both. They're worked out from the 24K rate.
- "Based on the world gold price with import duty, before GST. Jewellers set their own rates, so a quote can differ." Don't call it an IBJA rate.
- **Old rate**: the title is "Gold rate on 26 Dec", and the change since yesterday is left out.
- **No rate yet**: there's no row to open it from. The dashboard's notice covers it.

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

Route `(tabs)/settings`. Template [settings.html](/templates/settings.html). Members, backup, app lock, "What a jeweller takes off", and from stage 2 the account. "Privacy policy" opens tola.s3q.io/privacy in the browser; Google Play requires a link in the app. It also credits the Reserve Bank of India for past prices.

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
