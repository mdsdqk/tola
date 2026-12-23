# Enamel: design brief for Dashboard and Add holding

Confirmed on 23 December 2026. Open [enamel.html](enamel.html), [enamel-dark.html](enamel-dark.html), [enamel-states.html](enamel-states.html) and [enamel-states-dark.html](enamel-states-dark.html) in a browser to see it. They are pictures of the design, not app code. They load their fonts from Google Fonts.

Items marked **Proposed** were drawn or suggested after the brief was confirmed and still need a yes.

## Job and audience

A disciplined earner who looks after the family's gold. They check its worth in seconds, and enter 10 to 40 old pieces in one or two sittings.

## Direction

- Engraved gold under translucent enamel, on a clean, near-white page.
- The jewel is the only ornament: no scenery, pattern or texture elsewhere, and no pendant loop.
- Playfair for headings and main figures, Ysabeau Office for everything else. Both include ₹.
- Labels are plain and formal: "Net holdings", "Breakdown", "Buyback value".

## The jewel

- **One piece:** purity sets the waves, weight sets the lines, the owner sets the colour.
- **Household:** one ring per piece, as wide as its share of the value, inside a pearl border.
- The app never explains this. It's there for people to discover.
- Screen readers skip the art and read the figures.

## Dark mode

Pearl, chosen on 23 December 2026. An earlier teal version was rejected for looking cheap.

- Near-black page, so the jewel stands out. No teal or tinted backgrounds.
- Deeper enamel with gold engraving. The light version's engraving is white.
- A mother-of-pearl centre with the total in dark ink.
- Selected options get a thin gold outline. The main button is the only solid one, in ivory.

## Screens

- **Dashboard:** jewel with net holdings, then buyback value and rate, Breakdown, Members, Allocation, Performance.
- **Add holding:** one screen, with bill details folded away. The jewel and value update while typing. "Save and add another" is the main button.

## States

| State | What happens |
| --- | --- |
| No holdings | Plain white enamel in a gold rim, with "Add holding" |
| No rate | Rings follow weight, values show "n/a", and a notice links to Gold rate |
| Old rate | The jewel stays the same, and a notice gives the rate's age |
| Many holdings | The six most valuable pieces get their own rings, the rest share one gold ring |
| ₹1 crore or more | The total drops its paise so it fits |
| Largest text size | **Proposed:** the total moves below the jewel, and label and value stack |

**Proposed:** the shared gold ring is a thin trim, not drawn to scale. Drawn to scale, it can outweigh the named pieces.

## Colours

| Role | Light | Dark |
| --- | --- | --- |
| Background | `#fbfbfa` | `#0c0c0d` |
| Panel | `#ffffff` | `#141415` |
| Text | `#1d2a2c` | `#f4efe4` |
| Muted text | `#536062` | `#aaa598` |
| Main button | `#2a4f53` | `#efe5cf` |
| Gain | `#3b6350` | `#a9cfae` |
| Loss, error (**Proposed**) | `#9c3328` | `#f09a8a` |
| Selected outline | `#2a4f53` | `#d3b77c` |
| Text on the jewel's centre | `#1d2a2c` | `#1d1913` |

**Proposed** enamel colours for six members, in order: teal, rose clay, honey, olive, indigo, grey. Names always appear beside colours in lists, so colour is never the only cue there.

## Limits

- Touch targets are at least 48 dp on Android and 44 pt on iOS.
- Gains always carry a sign.
- The jewel must draw smoothly on a cheaper Android phone.

## Still open

- Part-grams and very heavy pieces. **Proposed:** round to a whole number of lines, with an upper limit.
- What happens past six members.
- Holdings with no value: whether they get a ring.
- Speed on a real phone hasn't been tested, nor has the pearl centre's brightness in a dark room.
- Borders of unselected fields are faint in both modes. Check them on a phone outdoors.
- "Net holdings" is the value before buyback deductions, and could be misread as after them.
