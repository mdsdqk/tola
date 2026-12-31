import type { Card } from "@tola/core";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, useWindowDimensions } from "react-native";

import { type Household, worthALook } from "@/data";
import { open } from "@/lib/navigate";
import { MAX_WIDTH, space, useTheme } from "@/theme";
import { FactCard, formOf, Section } from "@/ui";

import { cardText } from "./card-text";

export type WorthALookProps = {
  household: Household;
  onRate: () => void;
};

/** Up to three true things about this gold. Not there at all when none is. */
export function WorthALook({ household, onRate }: WorthALookProps) {
  const { memberTint } = useTheme();
  const { width } = useWindowDimensions();
  const [cards, setCards] = useState<Card[]>([]);

  useEffect(() => {
    let gone = false;
    worthALook(household).then(
      (due) => {
        if (!gone) setCards(due);
      },
      // The rest of the page doesn't depend on these.
      () => undefined,
    );
    return () => {
      gone = true;
    };
  }, [household]);

  const texts = cards.flatMap((card) => cardText(card, household.pieces) ?? []);
  if (texts.length === 0) return null;
  const page = Math.min(width, MAX_WIDTH) - space[4] * 2;
  const cardWidth = texts.length === 1 ? page : page * 0.88;

  return (
    <Section title="Worth a look">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={cardWidth + space[3]}
        style={styles.bleed}
        contentContainerStyle={styles.cards}
      >
        {texts.map(({ figure, text, small, piece }) => {
          const owner = household.members.find((member) => member.id === piece?.memberId)?.index ?? 0;
          return (
            <FactCard
              key={`${text}${small}`}
              width={cardWidth}
              figure={figure}
              text={text}
              small={small}
              tint={piece ? memberTint(owner) : "sand"}
              picture={piece ? { form: formOf(piece), owner } : undefined}
              onPress={() => (piece ? open(`/holdings/${piece.id}`) : onRate())}
            />
          );
        })}
      </ScrollView>
    </Section>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -space[4], flexGrow: 0 },
  cards: { gap: space[3], paddingHorizontal: space[4] },
});
