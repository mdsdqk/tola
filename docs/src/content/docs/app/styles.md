---
title: Styles and formats
description: Design tokens, and the formats for money, weight and dates.
sidebar:
  order: 4
---

## Tokens

The values come from [`tokens.json`](/templates/tokens.json). The app has them in `apps/mobile/src/theme`. The next build is light only: the dark values stay in the code but are switched off until the light design has settled.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `bg` | `#fbfbfa` | `#0c0c0d` | Screen background |
| `surface` | `#ffffff` | `#141415` | Cards, inputs |
| `surface2` | `#eef1ef` | `#1f1e20` | Pressed states, badges |
| `border` | `#dcdfde` | `#343236` | Card edges, lines between rows |
| `fieldBorder` | `#957e4b` | `#857349` | Inputs, choices, chips |
| `buttonBorder` | `#2a4f53` | `#857349` | Buttons that aren't solid |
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
| `positive` | `#2c6b48` | `#a9cfae` | Gains |
| `negative` | `#9c3328` | `#f09a8a` | Losses, errors, delete |
| `warningBg` | `#f7efdc` | `#26211a` | Notices |
| `warningText` | `#6b4e12` | `#f0d9a2` | Text on a notice |

`members` has six colours, used in order: teal, rose clay, honey, sage, indigo, pearl. They stay apart in the common kinds of colour blindness, but always show the name beside the colour. `purity` has its own golds and browns for Allocation, so a purity never looks like a member.

A selected option gets a tint and an outline, never a solid fill. The main button is the only solid thing on a screen.

### Scale and colour on the main screens

- One figure per screen is far bigger than anything else: the total. Section headings are half its size, and labels are small.
- Each member has a tint for screen tops and cards, as well as their colour. A piece's picture is in its owner's colour.
- Green and red are only for up and down, always with an arrow, a sign or a word.
- Screens are a tinted top with a white sheet over it.

Spacing runs 4, 8, 12, 16, 24, 32, 48. Type sizes are 14, 15, 17, 22, 28, and 46 for the main figure, or 36 from ₹1 crore up. Use `fontVariant: ["tabular-nums", "lining-nums"]` for figures. Anything you tap is at least 44 points high on iOS and 48 dp on Android.

## Fonts

Playfair for headings and main figures, Ysabeau Office for everything else. Both include ₹. They're on npm as `@expo-google-fonts/playfair` and `@expo-google-fonts/ysabeau-office`. They're bundled, so the app never fetches a font.

## The jewel

The jewel is the only ornament in the app. In the 0.1 alpha it's a fixed picture, made by `design/render-art.mjs`. Later it will be drawn from the gold itself, so no two households get the same one:

| Part | Comes from |
| --- | --- |
| Waves | Purity, 22 for 22K |
| Lines | Net weight, 10 for 10 g |
| Colour | Owner |
| Ring width, on the dashboard | Share of market value, widest outside |

- A manual holding has no purity or weight, so it gets plain circles.
- With more than six holdings, each member gets one ring instead, so every ring stays to scale. Its waves come from the member's average purity by weight, and its lines from how many pieces they own.
- With no rate yet, ring width follows weight instead.
- On the dashboard the jewel is wider than the screen and holds the total. Its engraved lines turn slowly and follow a finger. They stop when it's off screen or the phone asks for less motion.
- The app never explains any of this. It's there to be found.
- Hide the drawing from screen readers. The figures on it are ordinary text.
- In light mode the engraving is white and the centre is white. In dark mode the enamel is deeper, the engraving is gold and the centre is pearl.
- At the largest text sizes, move the total below the jewel.

Not decided yet: how to round part-grams, the most lines a heavy piece can have, and what happens past six members.

The reasons are in `design/brief.md`.

## Display formats

| Value | Example | How |
| --- | --- | --- |
| Calculated money | ₹1,96,722 | Whole rupees, Indian digit grouping |
| A price the user typed | ₹85,000, ₹85,000.50 | Paise only when there are any |
| Gain | +₹6,692, −₹1,000 | Whole rupees, always signed, with the minus sign `−` |
| Weight | 10.5 g, 1,186.487 g | Up to 3 decimals, no trailing zeros |
| Large money, in small spaces | ₹2.08L, ₹1.38Cr | From ₹1 lakh up, on the dashboard's Paid, Returns, note and cards. Never for the total or on a piece's page |
| Return in per cent | +15.2%, +207% | One decimal below 100% |
| Estimate | about ₹10,178 | The word "about", never ~ |
| Purity | 22K (916) | |
| Rate | ₹10,000 per gram | Whole rupees |
| Date | 14 Apr 2019 | |
| Instant | 2 Dec 2026, 9:30 am | In India, UTC+5:30 |

Round only when you show a figure. The database, the core and the vectors stay exact to the paisa. Rounded rows can differ from their total by a rupee, and that's fine: buyback value rests on an estimated percentage, so paise would claim an accuracy it doesn't have.

The formats are written by hand in `packages/core/src/format.ts`, because `Intl` gives different results on different phones.

## Parsing input

People type rupees and grams. Convert by working on the string, because `19.99 * 100` is `1998.9999999999998`:

1. Remove commas and spaces.
2. It must match `^\d+(\.\d+)?$`.
3. Rupees and percentages allow 2 decimals, grams 3. More is invalid.
4. Pad the decimals with zeros, join the two parts, and use `Number()`.

`"85,000.5"` with 2 decimals becomes `8500050`. `spec/vectors/parsing.json` has the cases.
