import { formatReturn, formatShortGain, formatShortRupees, formatYearly, type Holding, type Returns } from "@tola/core";
import { View } from "react-native";

import { plural } from "@/lib/plural";
import { fonts } from "@/theme";
import { NoteRow, type Stat, Stats, Txt } from "@/ui";

import type { Topic } from "../explain/explain-text";
import { noReturnsText } from "./no-returns-text";

export type FiguresProps = {
  returns: Returns;
  pieces: Holding[];
  onExplain: (topic: Topic) => void;
};

const tone = (paise: number) => (paise < 0 ? "negative" : "positive");

/** Paid, Returns and XIRR. For gifts alone, their value when received and how much they've grown. */
export function Figures({ returns, pieces, onExplain }: FiguresProps) {
  const { pricedCount, estimatedCount, unpricedCount, returnsPaise, giftsPaise, received } = returns;

  if (pricedCount > 0 && returnsPaise !== null) {
    const estimated = estimatedCount > 0;
    const gifts = giftsPaise !== null && giftsPaise > 0;
    const items: Stat[] = [
      { label: "Paid", value: formatShortRupees(returns.paidPaise), estimated },
      {
        label: "Returns",
        value: formatShortGain(returnsPaise),
        below: returns.returnsBps === null ? undefined : formatReturn(returns.returnsBps),
        estimated,
        color: tone(returnsPaise),
      },
      {
        label: "XIRR",
        value: returns.xirrBps === null ? "–" : formatYearly(returns.xirrBps),
        onExplain: () => onExplain({ kind: "xirr", bps: returns.xirrBps, onePiece: false }),
      },
    ];
    const estimates =
      pricedCount === 1 ? "The price is estimated" : `${estimatedCount} of ${pricedCount} prices ${estimatedCount === 1 ? "is" : "are"} estimated`;
    return (
      <View>
        <Stats items={items} />
        {gifts || estimated ? (
          <NoteRow onExplain={() => onExplain({ kind: "counted", gifts, estimatedCount })}>
            {gifts ? (
              <>
                <Txt style={{ fontFamily: fonts.semibold, fontSize: 16 }}>{formatShortRupees(giftsPaise)}</Txt>
                {` of the total is gifts and inheritance${estimated ? ". " : ""}`}
              </>
            ) : null}
            {estimated ? estimates : null}
          </NoteRow>
        ) : null}
        {unpricedCount > 0 ? (
          <NoteRow>
            {`We don't know the price of ${plural(unpricedCount, "piece")}, so ${unpricedCount === 1 ? "it's" : "they're"} not in returns`}
          </NoteRow>
        ) : null}
      </View>
    );
  }

  if (received.count > 0 && received.grownPaise !== null) {
    const { grownPaise } = received;
    return (
      <Stats
        items={[
          {
            label: "Value when received",
            value: formatShortRupees(received.thenPaise),
            estimated: true,
            onExplain: () => onExplain({ kind: "counted", gifts: true, estimatedCount: 0 }),
          },
          {
            label: grownPaise < 0 ? "Down by" : "Grown by",
            value: formatShortGain(grownPaise),
            estimated: true,
            color: tone(grownPaise),
          },
        ]}
      />
    );
  }

  return (
    <Txt color="textMuted" style={{ paddingBottom: 8 }}>
      {noReturnsText(pieces)}
    </Txt>
  );
}
