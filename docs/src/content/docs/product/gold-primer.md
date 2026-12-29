---
title: Gold primer
description: What Tola needs to know about gold.
sidebar:
  order: 3
---

This page covers what the app needs to know about gold, and stops there. Where the real world is messier than the app, the page says what Tola simplifies.

## Purity

Gold purity is written as karats or as fineness, parts per thousand of pure gold. Tola stores fineness as an integer and derives the karat label.

| Fineness | Karat | Common use |
| --- | --- | --- |
| 999 | 24K | Coins, bars, digital gold, SGBs |
| 995 | 24K | Some bars and digital gold |
| 916 | 22K | Most Indian jewellery |
| 875 | 21K | Some jewellery |
| 750 | 18K | Jewellery with stones |
| 585 | 14K | Lightweight and diamond jewellery |
| 375 | 9K | Rare in India |

Tola accepts only these seven values.

## Weight

- **Gross weight** is what the piece weighs on a scale, including stones, beads and other materials.
- **Net weight** is the weight of the gold alone. Jewellers print it on the bill.
- **Pure gold weight** is net weight times fineness. A 10 g, 22K chain holds 10 × 916 / 1000 = 9.16 g of pure gold.

Coins, bars, digital gold and SGBs have no stones, so gross and net weight are the same.

Tola stores weights as integer milligrams. A tola, the traditional unit the app is named after, is 11.6638 g, but Tola never displays it. Grams only.

## Price

A jewellery bill has three parts:

- **Gold value**: net weight times the shop's rate for that purity on that day.
- **Making charges**: the jeweller's fee for making the piece. Often 8 to 25 percent of the gold value.
- **GST**: tax on the gold value and the making charges.

Tola records the **total price paid** as the cost. Making charges and GST are optional fields, recorded so the app can show how much of the price you can't get back. Tola never calculates GST.

## Rates

Indian gold rates are quoted per gram or per 10 grams, usually for 24K (999) and 22K (916). Each city and each jeweller quotes slightly different figures.

India imports most of its gold, so prices follow the world price plus import duty, which has been 15% since 13 May 2026. GST is added on top when you buy.

Tola simplifies this to **one 24K (999) rate per gram**, in paise, with a timestamp. Tola's server works it out from the world price and the duty, without GST. The user never types one. The rate for any other purity is proportional:

```text
value of 1 g at fineness F = rate_999 × F / 999
```

A jeweller's own 22K rate will be a little different from this. That's fine for a portfolio view, and the [Gold rate](/app/screens/#gold-rate) sheet says so.

## Market value and buyback value

- **Market value** is what the gold content is worth at today's rate.
- **Buyback value** is what you'd get if you sold or exchanged it. Jewellers deduct a percentage, more for jewellery than for coins, and making charges never come back.

Tola estimates buyback value with a deduction per kind of holding, in basis points (1 bp = 0.01%). The defaults are round placeholders, not market data, and the user can change them.

| Kind | Default deduction |
| --- | --- |
| Jewellery | 1000 bp (10%) |
| Coin | 300 bp (3%) |
| Bar | 200 bp (2%) |
| Digital gold | 300 bp (3%) |
| SGB | 0 bp |

## Kinds of holding

| Kind | What it is | How Tola values it |
| --- | --- | --- |
| `jewellery` | Chains, rings, bangles. Any purity. | Net weight × fineness × rate |
| `coin` | Minted coins from banks, jewellers, e-commerce | Same |
| `bar` | Bars and biscuits | Same |
| `digital` | Gold bought through an app, held in a vault | Same, fineness 999 or 995 |
| `sgb` | Sovereign Gold Bonds. One unit is 1 g of 999 gold | Same, fineness 999. Weight is units × 1000 mg |
| `manual` | Gold ETFs, gold mutual funds, anything else | The value the user enters |

SGBs also pay 2.5% interest a year. Tola ignores the interest.

## HUID

Hallmarked jewellery sold in India carries a **HUID** (Hallmark Unique ID): six characters, letters and digits, laser-marked on the piece and printed on the bill. Tola stores it in upper case and only on jewellery. It's useful when selling or insuring a piece.

## How you got it

| Value | Meaning |
| --- | --- |
| `purchase` | You bought it. The price is required. |
| `gift` | Someone gave it to you. The price is optional. |
| `inheritance` | You inherited it. The price is optional. |

Without a price, Tola can value the holding but can't show a gain.
