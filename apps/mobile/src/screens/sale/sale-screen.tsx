import { indiaDate, validateSale, type Errors } from "@tola/core";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

import { recordSale } from "@/data";
import { fieldMessage } from "@/lib/messages";
import { feel } from "@/lib/feel";
import { close } from "@/lib/navigate";
import { space } from "@/theme";
import { Button, DateField, Screen, SHEET_EDGES, SheetHeader, TextField, Txt } from "@/ui";

import { saleInput } from "./sale-input";

const todayInIndia = () => indiaDate(new Date().toISOString());

export function SaleScreen({ id }: { id: string }) {
  const [soldOn, setSoldOn] = useState<string | null>(todayInIndia);
  const [price, setPrice] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const lock = useRef(false);

  let errors: Errors = {};
  if (submitted) {
    const checked = validateSale(saleInput(soldOn, price), { today: todayInIndia() });
    if (!checked.ok) errors = checked.errors;
  }

  async function save() {
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    try {
      const result = await recordSale(id, saleInput(soldOn, price));
      if (result.ok) {
        feel.done();
        // The lock stays on: the sheet is closing.
        router.back();
        return;
      }
      if (result.errors.soldOn || result.errors.salePricePaise) setSubmitted(true);
      else Alert.alert("Couldn't record the sale. This piece was sold or deleted.");
    } catch {
      Alert.alert("Couldn't record the sale. Try again.");
    }
    lock.current = false;
    setSaving(false);
  }

  return (
    <Screen edges={SHEET_EDGES} header={<SheetHeader title="Record sale" onClose={() => close()} />}>
      <View style={styles.form}>
        <Txt color="textMuted">It moves to Sold, at the end of Holdings, and leaves your total.</Txt>
        <DateField
          label="Sold on"
          value={soldOn}
          onChange={setSoldOn}
          max={todayInIndia()}
          error={fieldMessage(errors, "soldOn")}
        />
        <TextField
          label="Sale price"
          prefix="₹"
          keyboardType="decimal-pad"
          value={price}
          onChangeText={setPrice}
          error={fieldMessage(errors, "salePricePaise")}
        />
        <Button title="Record sale" variant="primary" onPress={() => void save()} busy={saving} busyTitle="Saving…" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: space[4] },
});
