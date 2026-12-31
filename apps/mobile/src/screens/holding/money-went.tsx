import { type Bill, formatExactRupees } from "@tola/core";
import { StyleSheet, View } from "react-native";

import { fonts, space, useTheme } from "@/theme";
import { DashedLine, Dot, NoteRow, Section, ShareBar, Txt } from "@/ui";

import { billText } from "./holding-text";

export type MoneyWentProps = {
  bill: Bill;
  paidPaise: number;
  onExplain: () => void;
};

export function MoneyWent({ bill, paidPaise, onExplain }: MoneyWentProps) {
  const { color } = useTheme();
  const { lines, sentence } = billText(bill);
  return (
    <Section title="Where your money went">
      <ShareBar
        parts={[
          { key: "gold", share: bill.goldPaise, color: "gold" },
          { key: "charges", share: bill.chargesPaise, color: "charges" },
        ]}
      />
      {lines.map(({ label, amount, part }) => (
        <View key={label}>
          <View accessible style={styles.line}>
            <Dot color={part} />
            <Txt style={styles.label}>{label}</Txt>
            <Txt>{amount}</Txt>
          </View>
          <DashedLine />
        </View>
      ))}
      <View accessible style={[styles.line, styles.sum, { borderBottomColor: color.text }]}>
        <Txt style={[styles.label, styles.strong]}>Originally paid</Txt>
        <Txt style={styles.strong}>{formatExactRupees(paidPaise)}</Txt>
      </View>
      <Txt style={styles.sentence}>
        {sentence.map(({ text, strong, tone }, index) => (
          <Txt key={index} color={tone ?? "text"} style={[styles.sentence, strong && styles.strong]}>
            {text}
          </Txt>
        ))}
      </Txt>
      {bill.estimated ? (
        <View style={styles.how}>
          <NoteRow onExplain={onExplain}>How we worked this out</NoteRow>
        </View>
      ) : null}
    </Section>
  );
}

const styles = StyleSheet.create({
  line: { minHeight: 46, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: space[1] },
  sum: { borderBottomWidth: 1, marginBottom: 14 },
  label: { flex: 1 },
  strong: { fontFamily: fonts.semibold },
  sentence: { fontSize: 18, lineHeight: 26 },
  how: { marginTop: space[3] },
});
