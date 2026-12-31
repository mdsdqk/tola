---
name: Tola
description: A family's gold, shown as engraved enamel on a clean white page.
colors:
  ink: "#1d2a2c"
  muted: "#536062"
  page: "#ffffff"
  line: "#dcdfde"
  field-border: "#957e4b"
  teal: "#2a4f53"
  teal-strong: "#1f3e41"
  teal-soft: "#e4eeec"
  gold-mark: "#b8862f"
  sand: "#f3e4c3"
  rate-gold: "#f3dfa9"
  notice: "#f7efdc"
  up: "#2c6b48"
  down: "#9c3328"
  member-1: "#2b6a72"
  member-1-tint: "#cfe3e1"
  member-2: "#b4694f"
  member-2-tint: "#f3d9cb"
  member-3: "#cfa950"
  member-3-tint: "#f6e4b4"
  member-4: "#6f8f86"
  member-4-tint: "#dae6e1"
  member-5: "#3a4279"
  member-5-tint: "#dcdff0"
  member-6: "#8d8574"
  member-6-tint: "#e9e5dc"
typography:
  total:
    fontFamily: "Playfair, serif"
    fontSize: "55px"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.012em"
  figure:
    fontFamily: "Playfair, serif"
    fontSize: "52px"
    fontWeight: 500
    lineHeight: 1.1
  heading:
    fontFamily: "Playfair, serif"
    fontSize: "25px"
    fontWeight: 500
    lineHeight: 1.15
  body:
    fontFamily: "Ysabeau Office, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.4
  stat:
    fontFamily: "Ysabeau Office, sans-serif"
    fontSize: "20px"
    fontWeight: 600
  label:
    fontFamily: "Ysabeau Office, sans-serif"
    fontSize: "14px"
    fontWeight: 500
  scope:
    fontFamily: "Ysabeau Office, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    letterSpacing: "0.13em"
rounded:
  control: "14px"
  card: "18px"
  sheet: "26px"
  pill: "25px"
spacing:
  gutter: "16px"
  section: "38px"
components:
  button-main:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.page}"
    rounded: "{rounded.control}"
    height: "48px"
  action-slot:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.page}"
    rounded: "{rounded.pill}"
    height: "50px"
  chip-selected:
    backgroundColor: "{colors.teal-soft}"
    textColor: "{colors.teal-strong}"
    rounded: "{rounded.control}"
---

# Design System: Tola

## Overview

**Creative North Star: "The enamel jewel"**

Tola looks like one well-made piece of enamelwork on a clean white page. The jewel holds the number that matters. Everything under it is plain, quiet and easy to read, so the colour comes from the family's gold and not from decoration.

The app is for a person checking their family's gold, often for a few seconds, and not always someone comfortable with finance. It uses everyday words, says "about" when it's guessing, and explains itself when asked.

`design/prototype` is the working reference. Behaviour is in `docs/src/content/docs/app/screens.md`.

**Key characteristics:**

- One very large figure on each screen, and small labels
- A tinted top with a white sheet over it
- A colour for each person, carried through pictures, tints and the graph
- Light only for the next build

## Colors

White and dark ink do most of the work. Teal is for actions and selection, gold for the price and the current tab.

- **Teal** (#2a4f53): the main button, the action slot and outlines of selected options.
- **Gold mark** (#b8862f): the graph for the whole household, and the line above the current tab. Never text.
- **Sand** (#f3e4c3): the top of any screen that shows everyone.
- **Member colours and tints**: the person's jewel, dot, bar and graph. The tint is for screen tops and cards.
- **Up** (#2c6b48) and **down** (#9c3328): gains and losses only.

**The Second Cue Rule.** Colour never works alone. Up and down also get an arrow, a sign or a word, and a member's colour always sits beside their name.

## Typography

Playfair for figures and headings, Ysabeau Office for everything else. Both have ₹. Use lining, tabular figures.

- **Total**: 13.5% of the screen's width, 11% from ₹1 crore and 9% from ₹100 crore, so it stays inside the jewel.
- **Scope heading** ("YOUR GOLD"): small spaced capitals. Only for the name of what a big figure shows. Section headings are Playfair in sentence case.
- **Estimates**: "about" is smaller and lighter than the figure after it.

## Layout

- One column, 16 px gutters, 38 px between sections. Works from 320 px wide.
- The jewel is 1.49 times the screen's width and is cropped by it. Its white centre fits everything about the total.
- The white sheet starts below the centre and slides up over the jewel.
- At the phone's largest text sizes, the total moves out of the jewel and sits below it.

## Elevation & Depth

Nearly flat. The jewel and a piece's picture have a soft shadow below them. The white sheet has a faint one above it. Cards, rows and the bottom bar use a line or a tint instead.

## Shapes

Circles belong to gold: the jewel and every piece. Controls have 14 px corners, cards 18, sheets 26. Dashed lines separate facts within a group, solid ones separate things you can open.

## Components

- **Scope heading.** The heading and the filter are one control. With no filter it has a chevron and opens the picker. With one, the words change and a ✕ takes the chevron's place. The bar that appears on scrolling uses the same control.
- **Bottom bar.** White, with a hairline on top. Three labelled tabs, then one wide slot. The slot is "Add gold" now, and later "Ask Tola" with a plus.
- **Stats.** Three figures under small labels. An i icon beside a label makes the whole cell open its explanation.
- **Note row.** One line of true facts with a single i button. Left out when it doesn't apply.
- **Rate row.** A gold band with the price and its last 30 days, below the graph. When the price is old or missing, a pale notice with "Try again" sits above the graph instead.
- **Fact card.** A big figure, one line and the piece's picture running off the edge, on the owner's tint.
- **Sheets.** For the rate, the picker and explanations. As tall as their content, closed by dragging down, tapping outside, Back or Close.
- **Toast.** Confirms a save. After a delete it has Undo.

**Motion.** On opening, the total counts up and the jewel settles. After that it's quiet: engraved lines turn slowly, a new piece lands in the list, and a piece's picture travels to its page with one pass of light. Nothing bounces. With reduced motion, things change without travelling.

## Do's and Don'ts

### Do:

- **Do** keep a control in the same place and style when its state changes.
- **Do** lead with weight when there's no price, and never with a zero or a blank.
- **Do** give every empty screen one action.
- **Do** keep names up to 80 characters readable: two lines in lists, in full on the piece's page.

### Don't:

- **Don't** use dark floating pills or bars, or a gold button.
- **Don't** put ornament anywhere but the jewels. No scenery, patterns or textures.
- **Don't** spin or zoom a piece's picture.
- **Don't** use streaks, badges, targets, tips or offers.
- **Don't** write "pure gold", "unrealised gain", "market value" or "buyback value" on screen.
