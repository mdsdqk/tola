---
title: Introduction
description: How the phone app behaves, and the rules every screen follows.
sidebar:
  order: 1
---

## Rules for every screen

- **Read from the database, write to the database.** No screen waits for a server, except the rate refresh and the account, backup and sharing screens.
- **All writes go through one write layer.** Screens never contain SQL.
- **Never do maths on money or weight in a component.** Call the core, then format the result.
- **Validate with the core.** It returns `errors` keyed by field, and the form shows them under the inputs.
- **Expect to be killed.** The phone may end the app whenever it's in the background. Anything saved must already be on disk. Anything half-typed may be lost.

## States

With local data most loading states disappear: a query takes milliseconds, so show nothing for the first frame and never a spinner. These remain:

| State | When |
| --- | --- |
| Empty | No holdings yet, or no match for the filters |
| No rate yet | The app has never been online |
| Old rate | Over 72 hours old, after days offline |
| Not backed up | Changes since the last backup |
| Busy | Saving a backup, restoring, importing a photo |
| Network failure | Rate refresh in stage 1, more from stage 2 |
| Rejected change | Stage 3 and later |

## Phone basics to get right

- Respect safe areas: the notch, the home bar, Android's gesture bar.
- Keep the focused input above the keyboard. The longest form has to work on a 360 × 640 phone.
- Use the decimal keypad for weights and money.
- Support the system font size. Check every screen at the largest setting.
- Label icon-only buttons for screen readers. Don't use colour alone for gain and loss, so keep the sign.
- Android's back button closes sheets first, then goes back.
