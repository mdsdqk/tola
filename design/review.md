# Design review, 25 December 2026

A review of the Enamel screens of 23 December and the templates of that date, against the brief and the spec.

**Decided on 25 December 2026:** keep Enamel and take the fixes, except number 3. The gold rate comes from Tola's server, and the user never types it. The [brief](brief.md), the templates and the spec have the result. "Now" below means 23 December.

- [enamel-revised.html](enamel-revised.html): Enamel with the fixes below
- [bangles.html](bangles.html): a new direction, not chosen

Both use the household in `spec/vectors/summary.json`. The family of 41 holdings is made up. Measurements are in CSS pixels on a 390 × 844 screen, where the tab bar leaves 760 visible.

## What works

- The jewel belongs to Tola: it's drawn from the holdings, so each household gets a different one.
- Dark mode is as good as light, with its own materials.
- The labels are plain, and the awkward cases (no rate, no cost, old rate) are already designed.

## What to fix

### 1. The breakdown doesn't contain the headline figure

The jewel says ₹1,96,721.72. Breakdown goes from gold value to buyback value and never shows that number. The same figure is "Net holdings" on the dashboard and "Market value" on the holding and the form. "Net" also suggests deductions are already taken off.

**Revised:** "Market value" everywhere, as a subtotal in Breakdown.

### 2. The weight field is hard to reach

People will enter 10 to 40 pieces. Weight changes every time, but it's the fifth field, 646 px down. The save bar is 168 px tall, so with the keyboard open about 330 px of form is left, or about 170 px on a 360 × 640 Android phone.

**Revised:** kind, weight and purity come first. While the keyboard is open the bar shrinks to one row, leaving about 430 px and 270 px. Tapping "Bangle" or "Ring" fills in the name. "Save and add another" also keeps kind, purity and acquisition.

### 3. The gold rate is buried

The rate sits on the dashboard as a small label, and its page is under Settings.

**Replaced.** The review took the spec's word that users type the rate, and proposed a better form for it. That was the wrong job: Tola should know the rate. The dashboard now shows today's rate from the server, and a tap opens a read-only sheet.

### 4. The gain is 1,335 px down

Buyback value appears twice before it. Members, Allocation and Breakdown are three sections that split the same total.

**Revised:** the gain moves up beside buyback value. Members becomes a tab in Allocation. The dashboard drops from about 1,500 px to 1,310.

### 5. Holdings doesn't scale, and has no Add button

Rows are 136 px apart, so four fit, and 41 holdings take about ten screens. The gift ring shows a necklace, because the picture follows the kind.

**Revised:** 80 px rows, seven to a screen. Add holding is in the header. Jewellery gets its own pictures: necklace, bangle, chain, earrings, ring. This needs one new field on a holding.

### 6. Allocation by purity doesn't add up

It totals ₹1,71,721.72. The ₹25,000 ETF is left out without a word.

**Revised:** a "No purity" row.

### 7. Paise suggest accuracy the figures don't have

Buyback value rests on a placeholder percentage, yet it's shown to the paisa. Paise also force the smaller type and the special case at one crore.

**Revised:** whole rupees for anything calculated. Keep paise for prices the user typed and for the stored values. Rounded rows can differ from their total by ₹1.

### 8. Some colours are too close, and field borders are too faint

| Check | Now | Revised |
| --- | --- | --- |
| Field border on white (3:1 is the usual minimum) | 1.34 | 3.92 |
| Field border, dark | 1.45 | 3.99 |
| Closest two members, normal vision | 5.8 (teal, grey) | 9.9 |
| Closest two members, colour-blind simulation | 2.1 (teal, grey) | 7.5 |

The member rows are OKLab distance × 100, where higher is easier to tell apart. Teal and rose barely change. The other four do.

### 9. Smaller points

- The light render fills selected options solid, so they compete with the main button. The templates and dark mode use a tint. The revision uses the tint everywhere.
- "Date" is optional in the spec, but the form doesn't say so.
- With no rate, the jewel says "n/a". The revision shows 17.155 g, which needs no rate.
- Above six holdings, the shared gold ring isn't to scale. The revision gives each member one ring instead, so all of them are.
- Members is a tab, but it's rarely opened after setup. The revision assumes it moves into Settings.

## The new direction: Bangles

Every round so far has put a round seal in the same layout. Bangles replaces the circle: the household's gold is a stack of bangles, one for each holding.

| What you see | Comes from |
| --- | --- |
| Height | Share of value |
| Motifs across the front | Purity, 22 for 22K |
| Pattern | Kind: petals for jewellery, discs for coins, cut stones for bars |
| Enamel | Owner |
| Tone of the gold | Purity |

**Better than Enamel at**

- Reading as Indian gold at a glance.
- Many holdings. All 41 pieces stay in the stack.
- The total. It sits on the page, so it can be large at any length or text size.
- Being useful. Tapping a bangle names the piece.

**Worse than Enamel at**

- Abstraction. A coin or an ETF drawn as a bangle may puzzle people, where a jewel doesn't.
- Restraint. It's richer and more literal, and closer to a jewellery shop.
- Slim pieces. In a stack of 41, the smallest are too thin to tap reliably.

## Recommendation

Take the fixes whichever look wins. Apart from the ring rule, they carry over, and the Bangles screens already use most of them. The harder states are drawn only for Enamel.

Keep Enamel unless Bangles is clearly the one you'd rather open every day. It's confirmed, quieter, and treats an ETF and a necklace equally well.

## Not checked

- Neither design has run on a phone. Drawing speed on a cheaper Android phone is still the main risk for both.
- Largest text size, screen readers and the remaining screens weren't redrawn.
- The keyboard heights are drawn estimates.
