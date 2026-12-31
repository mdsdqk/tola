---
title: Navigation
description: Every route in the app.
sidebar:
  order: 2
---

Expo Router turns files into routes. Names in parentheses group files without adding to the path.

```text
app/
  _layout.tsx                opens the database, migrates, app lock, then the stack
  welcome.tsx                first run
  restore.tsx                restore from a file (or the cloud, stage 2)
  (tabs)/
    _layout.tsx              tab bar
    index.tsx                Dashboard
    holdings.tsx             Holdings
    settings.tsx             Settings
  holdings/
    new.tsx                  Add holding, a modal
    [id]/
      index.tsx              Holding
      edit.tsx               Edit holding, a modal
      sale.tsx               Record sale, a form sheet
  rate.tsx                   Gold rate, a form sheet
  settings/
    members.tsx              Members
    backup.tsx               Backup and recovery code
  account/                   stage 2: signup, login, index
  sharing/                   stage 4: people, invite, accept
```

## What decides the first screen

1. Open the database and run migrations. If that fails, show the [recovery screen](/app/screens/#recovery).
2. If the app lock is on, ask for it.
3. No portfolio in the database: `welcome`. Otherwise: the tabs.

Being logged in is never part of this. An expired session shows a notice in Settings and blocks nothing.

## Links between screens

Pass IDs, not objects: `/holdings/e2a7...`. The screen loads its own row, so it's right even if the row changed. From stage 3, handle the row disappearing while the screen is open.

The dashboard filters itself in place, and that filter never reaches the Holdings tab. Holdings has its own member chips, always in view.

## The bottom bar

Three labelled tabs on the left, and one wide slot on the right. The slot holds "Add gold" now. Later it holds [Ask Tola](/product/roadmap/#asking-tola) with a plus beside it, so nothing else has to move. A gold line above a tab marks the current one.
