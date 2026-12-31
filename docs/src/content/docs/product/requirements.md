---
title: Requirements
description: What each stage must do, as user stories and constraints.
sidebar:
  order: 1
---

## Users

One person manages the household's gold on their phone. Other family members are **members**: names that own things. They don't have accounts and may never open the app.

From stage 4, a family member can also become a **user** with their own login. A member and a user are different things throughout this spec.

## Stage 1: local

### First run

- I open the app, type my name, and I'm in. No email, no password.
- I'm added as a member with the relation "self".
- Or I restore from a backup file.

### Members

- I can add family members with a name and a relation: spouse, child, parent, sibling or other.
- I can rename a member or change their relation. I can't change my own relation.
- I can delete a member who owns no holdings, held or sold. I can't delete myself.

### Holdings

- I can add a holding and say which member owns it.
- A holding is jewellery, a coin, a bar, digital gold, a Sovereign Gold Bond, or a manually valued item (gold ETF, gold fund, anything else).
- For physical gold I record purity and net gold weight. For jewellery I can also record its type (necklace, bangle, chain, earrings or ring), gross weight and HUID.
- I record how I got it: bought, gift or inheritance. If I bought it, I can add the total price, and the making charges and GST within it. None of the three is required.
- I can give the date as a day, a month, a year or "not sure". With a date and no price, the app estimates the price from what gold cost then: that day's rate, or the average for the month or year. It says "about" and can explain itself.
- For manually valued items I enter the current value and update it when I like.
- I can edit or delete a holding.
- I can mark a holding as sold, with date and price. It drops out of current totals and stays in my history.
- I can filter by member, kind and status, and search by name.

### Rates and valuation

- The app knows today's gold rate and values everything I own at it. The rate comes from Tola's server. I never type one.
- Offline, the app uses the last rate it got and says how old it is.
- I can see today's rate for 24K, 22K, 18K and 14K, and the last 30 days.
- For every holding I see what it's worth, its actual weight and its purity. If I bought it, I also see what I paid, my return and the XIRR.
- Returns are measured against everything I paid, making charges and GST included. The holding's page shows how much went to gold and how much to charges.
- Gifts and inheritance count in the total, the weight and the graph, never in what I paid, returns or XIRR. A gift's own page shows how much it has grown since I got it.
- What a jeweller might pay is one line on a holding's page, and nowhere else.
- I see the household's total, its weight, the change since yesterday, and its value over time.
- I can narrow all of that to one member, kind or purity, and I can always see that I have, and undo it.
- The dashboard shows a few facts about my own gold, a different set each time I open the app.
- If the rate is more than 72 hours old, the app warns me.
- I can change the buyback deduction for each kind.

### Bills

- I can attach photos or PDFs to a holding, view them and delete them.

### Backup and lock

- I can save everything, bills included, to one encrypted file and send it wherever I like.
- I can restore that file on another phone with my recovery code.
- The app reminds me when I have changes that aren't backed up.
- I can require my fingerprint, face or phone PIN to open the app.

## Stage 2: account and cloud backup

- I can create an account when I want one. Nothing in stage 1 asks for it.
- The app backs up by itself, encrypted before it leaves the phone.
- On a new phone I log in, enter my recovery code and restore.
- I can log out, and my data stays on the phone.
- I can delete my account and everything on the server, from inside the app.

## Stage 3: sync

- I can turn on sync and use the same portfolio on my phone and tablet, each working offline.
- Before I turn it on, the app tells me the server will be able to read my data.
- Edits to different fields on two devices both survive.
- If one of my changes can't be kept, the app tells me which and why.

## Stage 4: sharing

- I can invite someone by link as an editor or a viewer.
- They accept with their own account and see the same portfolio, next to their own.
- I can change their role or remove them.
- When I remove someone, their app deletes its copy the next time it connects.

## Constraints

- Everything in stage 1 except fetching the rate works in airplane mode.
- Fetching the rate sends nothing about the user or their gold.
- An app update never loses data, even if the user skips several versions.
- Money is integer paise and weight is integer milligrams. No floating-point maths on either.
- The core passes every case in `spec/vectors/`.
- Bills are JPEG, PNG, WebP or PDF, at most 5 MB each once stored.
- A server never tells one user that another user's data exists: 404, not 403.
- No locker locations or addresses. Tola tracks what you own, not where it's kept.
- No analytics or crash report may contain holdings, names or values.

## Out of scope

- A web app, deals and a Telegram bot.
- Pure gold weight, anywhere on screen. The core may still use it to work out a value.
- Silver and other metals.
- Typing in a gold rate, or choosing a city's or a jeweller's rate.
- Capital gains tax.
- Live prices for ETFs and funds.
