import { formatReturn, formatShortGain, formatShortRupees, formatYearly, type Returns } from "@tola/core";
import { View } from "react-native";

import { plural } from "@/lib/plural";
import { fonts } from "@/theme";
import { NoteRow, type Stat, Stats, Txt } from "@/ui";

import type { Topic } from "../explain/explain-text";

export type FiguresProps = {
  returns: Returns;
  pieceCount: number;
  onExplain: (topic: Topic) => void;
};

const tone = (paise: number) => (paise < 0 ? "negative" : "positive");

/** Paid, Returns and XIRR. For gifts alone, their value when received and how much they've grown. */
export function Figures({ returns, pieceCount, onExplain }: FiguresProps) {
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
            {`${plural(unpricedCount, "piece")} ${unpricedCount === 1 ? "has no price or date, so it's" : "have no price or date, so they're"} not in returns`}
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
      {pieceCount === 1
        ? "Add when you got it to see how much it has grown. The year is enough."
        : "Add when you got these pieces to see how much they've grown. The year is enough."}
    </Txt>
  );
}
