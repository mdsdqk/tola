import { formatDate, formatRupees, formatWeight, formatYearly } from "@tola/core";

import { plural } from "@/lib/plural";

export type Topic =
  | { kind: "xirr"; bps: number | null; onePiece: boolean }
  /** What the dashboard's figures cover: gifts, estimated prices or both. */
  | { kind: "counted"; gifts: boolean; estimatedCount: number }
  | {
      kind: "estimate";
      bought: boolean;
      acquiredOn: string;
      karat: string;
      paisePerGram: number;
      weightMg: number;
      estimatePaise: number;
    }
  | { kind: "bill"; acquiredOn: string; paidPaise: number; goldPaise: number; chargesPaise: number };

export type Block =
  | { type: "text" | "small" | "heading"; text: string }
  | { type: "sum"; rows: { label: string; value: string }[] };

export interface Explanation {
  title: string;
  blocks: Block[];
}

const text = (words: string): Block => ({ type: "text", text: words });
const small = (words: string): Block => ({ type: "small", text: words });

const GIFTS = {
  title: "Gifts and inheritance",
  blocks: [
    text("Gifts and inheritance count in your total, your weight and the graph."),
    text(
      "They aren't in Paid, Returns or XIRR, because you didn't spend money on them. Being given a chain makes you richer, but it isn't a return.",
    ),
    small("Open a gift to see how much it has grown since you received it."),
  ],
};

function estimates(count: number): Explanation {
  const one = count === 1;
  return {
    title: "Estimated prices",
    blocks: [
      text(
        `You didn't enter a price for ${one ? "one piece" : plural(count, "piece")}, so we used the average gold price from when you bought ${one ? "it" : "them"}.`,
      ),
      text("Making charges and GST aren't in that, so your real returns are probably a little lower."),
    ],
  };
}

function xirr(bps: number | null, onePiece: boolean): Explanation {
  const title = "What XIRR means";
  if (bps === null) {
    return {
      title,
      blocks: [
        text(
          onePiece
            ? "XIRR is your return as a yearly rate. It needs a date, and a year or more since then. Before that, the number swings too much to mean anything."
            : "XIRR is your return as a yearly rate. It needs at least one piece with a date, held for a year or more. Before that, the number swings too much to mean anything.",
        ),
      ],
    };
  }
  return {
    title,
    blocks: [
      text(
        bps < 0
          ? `${onePiece ? "This piece has" : "What you bought has"} changed as if your money lost ${formatYearly(-bps)} every year.`
          : `${onePiece ? "This piece has" : "What you bought has"} grown as if your money earned ${formatYearly(bps)} every year, with each year's growth earning too.`,
      ),
      text(
        `It isn't your total return divided by the number of years, because growth builds on earlier growth. It also counts when you ${onePiece ? "bought it" : "bought each piece"}, so you can compare it with a fixed deposit or a mutual fund.`,
      ),
      small(`${onePiece ? "" : "Gifts and inheritance aren't counted. "}Short for "extended internal rate of return".`),
    ],
  };
}

function estimate(topic: Extract<Topic, { kind: "estimate" }>): Explanation {
  const { acquiredOn, bought } = topic;
  const day = acquiredOn.length === 10;
  const span = acquiredOn.length === 4 ? "year" : "month";
  return {
    title: `About ${formatRupees(topic.estimatePaise)}`,
    blocks: [
      text(`You said you got it ${day ? "on" : "in"} ${formatDate(acquiredOn)}.`),
      {
        type: "sum",
        rows: [
          {
            label: `${topic.karat} gold that ${span}, on average`,
            value: `about ${formatRupees(topic.paisePerGram)} a gram`,
          },
          { label: "Weight", value: formatWeight(topic.weightMg) },
          { label: "Estimate", value: `about ${formatRupees(topic.estimatePaise)}` },
        ],
      },
      text(
        bought
          ? "Making charges and GST aren't included, so you probably paid more. If you find the bill, add the real price in Edit."
          : "This is the value of the gold alone.",
      ),
      small("Past prices are from the Reserve Bank of India, and our own from May 2026."),
    ],
  };
}

export function explain(topic: Topic): Explanation {
  switch (topic.kind) {
    case "xirr":
      return xirr(topic.bps, topic.onePiece);
    case "estimate":
      return estimate(topic);
    case "bill": {
      const day = topic.acquiredOn.length === 10;
      return {
        title: "How we worked this out",
        blocks: [
          text(
            `You paid ${formatRupees(topic.paidPaise)}. From the average gold price ${day ? "that month" : `in ${formatDate(topic.acquiredOn)}`}, the gold in it was worth about ${formatRupees(topic.goldPaise)}.`,
          ),
          text(
            `The rest, about ${formatRupees(topic.chargesPaise)}, must have gone to making charges, tax and any stones.`,
          ),
          small("If you have the bill, add the exact amounts in Edit."),
        ],
      };
    }
    case "counted": {
      const about = estimates(topic.estimatedCount);
      if (!topic.gifts) return about;
      if (topic.estimatedCount === 0) return GIFTS;
      return {
        title: "What these figures count",
        blocks: [...GIFTS.blocks, { type: "heading", text: about.title }, ...about.blocks],
      };
    }
  }
}
