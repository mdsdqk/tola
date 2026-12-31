---
title: Roadmap
description: The four stages, what each one risks, and when to move on.
sidebar:
  order: 2
---

| Stage | Main risk | Move on when |
| --- | --- | --- |
| 1. Local | Losing data through an update, a bug or a lost phone | It has held a real family's gold, and a backup has been restored on a second device |
| 2. Backup | People lose their recovery code | A restore from the cloud works on a wiped phone |
| 3. Sync | Copies that silently disagree | Two devices pass every failure test |
| 4. Sharing | Someone sees or changes what they shouldn't | Every role has a test for every action |

## Why this order

**Backup before sync.** A backup is one device writing a file. Sync is several devices writing the same rows. Backup removes the biggest risk for a small part of the work.

**Sync before sharing.** Sharing is sync plus permissions. One person's two devices have to agree before other people are added.

## Asking Tola

Planned for app version 0.2 or 0.3, separate from the stages: one place to ask about your gold ("How much is Asha's gold worth?") or say what to add ("a 10 gram 22K chain from last Diwali"). It takes over the Add gold slot in the bottom bar, and adding by hand stays one tap.

Decide before building it:

- **Where it runs.** Stage 1 promises that nothing about the user's gold leaves the phone. Either it runs on the phone, or the user turns it on after being told what is sent.
- **What it may change.** It should fill in the normal form for the user to check and save, not write by itself.

## Who can read the data

This is a promise to the user, so it's decided here and not left to the code.

| Stage | On the server | Can the server read it? |
| --- | --- | --- |
| 1 | Nothing. Fetching a rate sends no personal data. | No |
| 2 | Encrypted backups | No. The key never leaves the phone. |
| 3 and 4 | The portfolio's rows and bill files | **Yes.** The app says so before sync is turned on. |

Sync is readable because the server checks each change against Tola's rules and decides who may make it. End-to-end encrypted sync is possible and much harder, and isn't planned yet.

## Prepared for in stage 1

These cost little now and a lot later:

- UUIDs made on the phone
- a `portfolio_id` on every row
- soft deletes
- one write layer that every change goes through
- members kept separate from users

Nothing else for later stages goes into stage 1. No sync queue, no `user_id`, no login screen.
