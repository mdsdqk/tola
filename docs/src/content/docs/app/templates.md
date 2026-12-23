---
title: Templates
description: Static pictures of the phone screens.
sidebar:
  order: 5
---

The [templates](/templates/index.html) are HTML pages laid out at phone width. They show what's on each screen and in what order, so you don't have to design from nothing. React Native has no HTML or CSS, so there's nothing to copy. Build each screen from `View`, `Text` and `Pressable`, and use the platform's own controls for dates, switches and sheets.

The sample data is the household in `spec/vectors/summary.json` at ₹10,000 per gram, so every figure on screen matches a test case.

The [jewels](/app/styles/#the-jewel) are ready-made pictures, not drawn from data. The app has to draw its own. Templates follow your system's light or dark setting.

| Template | Screen |
| --- | --- |
| [welcome.html](/templates/welcome.html) | Welcome |
| [dashboard.html](/templates/dashboard.html) | Dashboard |
| [holdings.html](/templates/holdings.html) | Holdings |
| [holding.html](/templates/holding.html) | Holding, with the [sale sheet](/templates/holding.html#sale) |
| [holding-form.html](/templates/holding-form.html) | Add or edit holding |
| [members.html](/templates/members.html) | Members |
| [settings.html](/templates/settings.html) | Settings |
| [rate.html](/templates/rate.html) | Gold rate |
| [backup.html](/templates/backup.html) | Backup |
| [restore.html](/templates/restore.html) | Restore |
| [signup.html](/templates/signup.html), [login.html](/templates/login.html) | Stage 2 |

Each one shows the normal state. The others are described in the hidden blocks on the [screens](/app/screens/) page.
