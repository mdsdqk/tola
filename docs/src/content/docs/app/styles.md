---
title: Styles and formats
description: Design tokens, and the formats for money, weight and dates.
sidebar:
  order: 4
---

## Tokens

Put the values from [`tokens.json`](/templates/tokens.json) in `apps/mobile/src/theme.ts`, and pick light or dark with `useColorScheme()`.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `bg` | `#fbfbfa` | `#0c0c0d` | Screen background |
| `surface` | `#ffffff` | `#141415` | Cards, inputs |
| `surface2` | `#eef1ef` | `#1f1e20` | Pressed states, badges |
| `border` | `#dcdfde` | `#343236` | Borders, lines between rows |
| `frame` | `#c9ad79` | `#5a4d34` | Gold lines around sections |
| `text` | `#1d2a2c` | `#f4efe4` | Body text |
| `textMuted` | `#536062` | `#aaa598` | Labels, notes |
| `accent` | `#2a4f53` | `#efe5cf` | Main button, links |
| `accentStrong` | `#1f3e41` | `#f0d9a2` | Text on a selected option |
| `accentSoft` | `#e4eeec` | `#26211a` | Fill of a selected option |
| `onAccent` | `#ffffff` | `#1a1712` | Text on the main button |
| `selected` | `#2a4f53` | `#d3b77c` | Outline of a selected option |
| `jewelText` | `#1d2a2c` | `#1d1913` | Figure on the jewel's centre |
| `jewelLabel` | `#536062` | `#453e31` | Labels on the jewel's centre |
| `positive` | `#3b6350` | `#a9cfae` | Gains |
| `negative` | `#9c3328` | `#f09a8a` | Losses, errors, delete |
| `warningBg` | `#f7efdc` | `#26211a` | Notices |
| `warningText` | `#6b4e12` | `#f0d9a2` | Text on a notice |

`members` has six colours, used in order: teal, rose clay, honey, olive, indigo, grey. Always show the name beside the colour.

Spacing runs 4, 8, 12, 16, 24, 32, 48. Type sizes are 14, 15, 17, 22, 28, and 46 for the main figure. Use `fontVariant: ["tabular-nums", "lining-nums"]` for figures. Anything you tap is at least 44 points high on iOS and 48 dp on Android.

## Fonts

Playfair for headings and main figures, Ysabeau Office for everything else. Both include ₹. They're on npm as `@expo-google-fonts/playfair` and `@expo-google-fonts/ysabeau-office`. Bundle them, so the app never fetches a font.

## The jewel

The jewel is the only ornament in the app. It's drawn from the gold itself, so no two households get the same one.

| Part | Comes from |
| --- | --- |
| Waves | Purity, 22 for 22K |
| Lines | Net weight, 10 for 10 g |
| Colour | Owner |
| Ring width, on the dashboard | Share of market value |

- A manual holding has no purity or weight, so it gets plain circles.
- With more than six holdings, the six most valuable get a ring each and the rest share one thin gold ring. That ring isn't to scale.
- With no rate, ring width follows pure gold instead.
- The app never explains any of this. It's there to be found.
- Hide the drawing from screen readers. The figures on it are ordinary text.
- In light mode the engraving is white and the centre is white. In dark mode the enamel is deeper, the engraving is gold and the centre is pearl.
- At the largest text sizes, move the total below the jewel.

Not decided yet: how to round part-grams, the most lines a heavy piece can have, and what happens past six members. Try the drawing on a cheap Android phone before you build screens around it.

The reasons are in `design/brief.md`.

## Display formats

| Value | Example | How |
| --- | --- | --- |
| Money | ₹1,96,721.72 | `Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" })` on `paise / 100` |
| Main figure | ₹1,96,721.<small>72</small>, ₹1,24,80,350 | Smaller paise. None from ₹1 crore up |
| Gain | +₹6,691.69, −₹1,000.00 | Always signed, with the minus sign `−` |
| Weight | 10.500 g | `(mg / 1000).toFixed(3)` |
| Purity | 22K (916) | |
| Rate | ₹10,000.00/g | |
| Date | 14 Apr 2019 | `Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" })` |
| Instant | 2 Dec 2026, 9:30 am | Same, with `timeZone: "Asia/Kolkata"` |

Check the `Intl` output on a real Android phone and a real iPhone. The JavaScript engine isn't your browser's.

## Parsing input

People type rupees and grams. Convert by working on the string, because `19.99 * 100` is `1998.9999999999998`:

1. Remove commas and spaces.
2. It must match `^\d+(\.\d+)?$`.
3. Rupees and percentages allow 2 decimals, grams 3. More is invalid.
4. Pad the decimals with zeros, join the two parts, and use `Number()`.

`"85,000.5"` with 2 decimals becomes `8500050`. `spec/vectors/parsing.json` has the cases.
