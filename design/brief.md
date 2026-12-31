# Enamel: design brief

> The look still stands: enamel, engraved gold, Playfair and Ysabeau Office. The screens, labels and layout below were replaced on 31 December 2026. See [DESIGN.md](../DESIGN.md) and [prototype](prototype/index.html).

Confirmed on 23 December 2026, and revised on 25 December. Open [enamel-revised.html](enamel-revised.html) in a browser to see it, in light, dark and the harder states. It's a picture of the design, not app code, and it loads its fonts from Google Fonts.

The reasons for the revision are in [review.md](review.md). The four files from 23 December ([enamel.html](enamel.html), [enamel-dark.html](enamel-dark.html), [enamel-states.html](enamel-states.html), [enamel-states-dark.html](enamel-states-dark.html)) are out of date and kept for reference. So is [bangles.html](bangles.html), a direction that wasn't chosen.

Items marked **Proposed** still need a yes.

## Job and audience

A disciplined earner who looks after the family's gold. They check its worth in seconds, and enter 10 to 40 old pieces in one or two sittings.

Tola knows today's gold rate and values the household's gold at it. Tola's server works the rate out each day from the world gold price and import duty. Nobody types one.

## Direction

- Engraved gold under translucent enamel, on a clean, near-white page.
- The jewel is the only ornament: no scenery, pattern or texture elsewhere, and no pendant loop.
- Playfair for headings and main figures, Ysabeau Office for everything else. Both include ₹.
- Labels are plain and formal: "Market value", "Breakdown", "Buyback value".
- Calculated figures are whole rupees. Prices the user typed keep their paise, if any.

## The jewel

- **One piece:** purity sets the waves, weight sets the lines, the owner sets the colour.
- **Household:** one ring per piece, as wide as its share of the value, inside a pearl border. Above six pieces, one ring per member instead, so every ring stays to scale.
- The app never explains this. It's there for people to discover.
- Screen readers skip the art and read the figures.

## Dark mode

Pearl, chosen on 23 December 2026. An earlier teal version was rejected for looking cheap.

- Near-black page, so the jewel stands out. No teal or tinted backgrounds.
- Deeper enamel with gold engraving. The light version's engraving is white.
- A mother-of-pearl centre with the total in dark ink.

In both modes, a selected option gets a tint and a thin outline. The main button is the only solid one: teal in light, ivory in dark.

## Screens

- **Dashboard:** jewel with market value, then buyback value and gain side by side, then today's rate, Allocation (member, purity, kind) and Breakdown.
- **Gold rate:** a read-only sheet from the rate row. **Proposed:** the rate for four purities, for 1 and 10 grams, and the last 30 days.
- **Holdings:** 80-point rows, with "Add holding" in the header. A picture for each type of jewellery.
- **Add holding:** one screen. Kind, weight and purity come first, bill details are folded away. The jewel and value update while typing. The bar shrinks to one row while the keyboard is open. "Save and add another" is the main button, and keeps kind, purity, owner and acquisition.
- **Holding:** market value, then buyback value and gain, then cost and details.
- **Three tabs:** Dashboard, Holdings, Settings. Members opens from Settings.

## States

| State | What happens |
| --- | --- |
| No holdings | Plain white enamel in a gold rim, with "Add holding" |
| No rate yet | Only if the app has never been online. The jewel leads with grams of pure gold, rings follow weight, and the rate row offers "Try again" |
| Old rate | Over 72 hours. Values stay, and the rate row becomes a notice with its age |
| Many holdings | Above six, one ring per member |
| ₹1 crore or more | The total gets smaller type so it fits |
| Largest text size | **Proposed:** the total moves below the jewel, and label and value stack |

## Colours

| Role | Light | Dark |
| --- | --- | --- |
| Background | `#fbfbfa` | `#0c0c0d` |
| Panel | `#ffffff` | `#141415` |
| Text | `#1d2a2c` | `#f4efe4` |
| Muted text | `#536062` | `#aaa598` |
| Main button | `#2a4f53` | `#efe5cf` |
| Field border | `#957e4b` | `#857349` |
| Gain | `#2c6b48` | `#a9cfae` |
| Loss, error | `#9c3328` | `#f09a8a` |
| Selected outline | `#2a4f53` | `#d3b77c` |
| Text on the jewel's centre | `#1d2a2c` | `#1d1913` |

Six member colours, in order: teal, rose clay, honey, sage, indigo, pearl. Names always appear beside colours in lists, so colour is never the only cue there. The full set is in `tokens.json`.

## Limits

- Touch targets are at least 48 dp on Android and 44 pt on iOS.
- Gains always carry a sign.
- The jewel must draw smoothly on a cheaper Android phone.

## Still open

- Part-grams and very heavy pieces. **Proposed:** round to a whole number of lines, with an upper limit.
- What happens past six members.
- Speed on a real phone hasn't been tested, nor has the pearl centre's brightness in a dark room.
- The Bill details fields, Settings, Backup and the other small screens have templates but no board.
