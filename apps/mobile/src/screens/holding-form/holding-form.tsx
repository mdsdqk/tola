import {
  FINENESSES,
  formatPurity,
  indiaDate,
  JEWELLERY_TYPE_LABEL,
  karatLabel,
  KIND_LABEL,
  type Acquisition,
  type Fineness,
  type Holding,
  type PriceHistory,
  validateHolding,
} from "@tola/core";
import { router, usePreventRemove } from "expo-router";
import { type ComponentRef, type ReactNode, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Alert,
  BackHandler,
  Keyboard,
  type ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

import { addHolding, type MemberRow, updateHolding } from "@/data";
import { feel } from "@/lib/feel";
import { setLanded } from "@/lib/landing";
import { close } from "@/lib/navigate";
import { OPENING_MS } from "@/lib/once";
import { isolate, showToast } from "@/lib/toast";
import { LARGE_TEXT, space, useTheme } from "@/theme";
import {
  Button,
  ChipGroup,
  Field,
  formOf,
  PiecePicture,
  Screen,
  Segmented,
  SheetHeader,
  TextField,
  type TextFieldRef,
  Txt,
} from "@/ui";

import { AddMemberModal } from "./add-member-modal";
import { estimateText } from "./estimate";
import { EstimateBox } from "./estimate-box";
import {
  CHARGE_FIELDS,
  choosePiece,
  errorTexts,
  type FieldErrors,
  type FieldKey,
  firstError,
  type FormValues,
  hasCharges,
  type InputKey,
  inputOrder,
  MORE_FIELDS,
  nextValues,
  settle,
  toInput,
  typedDate,
  wouldLose,
} from "./form-values";
import { JewelleryStep, KindStep } from "./piece-steps";
import { SaveBar } from "./save-bar";
import { WhenFields } from "./when-fields";

export type HoldingFormProps = {
  /** The piece being edited, or null for a new one. */
  stored: Holding | null;
  start: FormValues;
  members: MemberRow[];
  history: PriceHistory;
};

type Step = "kind" | "jewellery" | "form";

const COMMON_PURITIES: Fineness[] = [999, 916, 750, 585];
const DIGITAL_PURITIES: Fineness[] = [999, 995];
const HOW: { value: Acquisition; label: string }[] = [
  { value: "purchase", label: "Bought" },
  { value: "gift", label: "Gift" },
  { value: "inheritance", label: "Inherited" },
];

const todayInIndia = () => indiaDate(new Date().toISOString());

function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener("keyboardDidShow", () => setOpen(true));
    const hidden = Keyboard.addListener("keyboardDidHide", () => setOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return open;
}

export function HoldingForm({ stored, start, members, history }: HoldingFormProps) {
  const editing = stored !== null;
  const { memberColor } = useTheme();
  const stacked = useWindowDimensions().fontScale >= LARGE_TEXT;
  const typing = useKeyboardOpen();
  const today = todayInIndia();

  const [step, setStep] = useState<Step>(editing ? "form" : "kind");
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState<"save" | "another" | null>(null);
  const [added, setAdded] = useState(0);
  const [chargesOpen, setChargesOpen] = useState(start.makingCharges !== "" || start.gst !== "");
  const [moreOpen, setMoreOpen] = useState([start.grossWeight, start.huid, start.seller, start.notes].some(Boolean));
  const [allPurities, setAllPurities] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [reveal, setReveal] = useState<{ field: FieldKey; focus: boolean } | null>(null);

  const lock = useRef(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const content = useRef<ComponentRef<typeof View>>(null);
  const places = useRef<Partial<Record<FieldKey, ComponentRef<typeof View> | null>>>({});
  const inputs = useRef<Partial<Record<InputKey, TextFieldRef | null>>>({});
  const focused = useRef<InputKey | null>(null);

  const { kind } = values;
  const bought = values.acquisition === "purchase";
  const owner = members.find((member) => member.id === values.memberId)?.index ?? 0;
  const showCharges = chargesOpen || CHARGE_FIELDS.some((field) => errors[field]);
  const showMore = moreOpen || MORE_FIELDS.some((field) => errors[field]);
  const estimate = estimateText(values, history, today);

  usePreventRemove(!saved && !leaving && wouldLose(values, start, editing), ({ repeat }) => {
    Alert.alert(
      editing ? "Leave without saving?" : "Leave this piece?",
      editing ? "Your changes to it will be lost." : "What you've typed will be lost.",
      [
        { text: "Keep editing", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: () => {
            setLeaving(true);
            repeat();
          },
        },
      ],
    );
  });

  // Leaves only after the render that lifts the guard above.
  useEffect(() => {
    if (!saved) return;
    if (editing) router.back();
    else router.dismissTo("/holdings");
  }, [saved, editing]);

  // Android's Back goes through the steps before it leaves. Nothing typed is lost on the way.
  useEffect(() => {
    const previous: Step | null =
      step === "jewellery" ? (editing ? "form" : "kind") : step === "form" && !editing ? stepBefore(values) : null;
    if (previous === null) return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      setStep(previous);
      return true;
    });
    return () => back.remove();
  }, [step, editing, values]);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  function scrollTo(field: FieldKey) {
    const node = places.current[field];
    if (!node || !content.current) return;
    node.measureLayout(content.current, (_x, y) => scroll.current?.scrollTo({ y, animated: true }));
  }

  useEffect(() => {
    if (!reveal) return;
    // A frame later, so that fields which just opened have been laid out.
    const frame = requestAnimationFrame(() => {
      const { field, focus } = reveal;
      const input = inputs.current[field as InputKey];
      if (focus && input) input.focus();
      else Keyboard.dismiss();
      scrollTo(field);
    });
    return () => cancelAnimationFrame(frame);
  }, [reveal]);

  useEffect(() => {
    if (!typing) return;
    // The buttons shrink as the keyboard opens, and Android has scrolled the label out of sight by then.
    const settled = setTimeout(() => {
      if (focused.current) scrollTo(focused.current);
    }, 100);
    return () => clearTimeout(settled);
  }, [typing]);

  function set(changes: Partial<FormValues>) {
    setValues((current) => ({ ...current, ...changes }));
    setErrors((current) => settle(current, changes));
  }

  function choose(...piece: [kind: FormValues["kind"], type: FormValues["jewelleryType"]]) {
    feel.choose();
    setValues((current) => choosePiece(current, ...piece));
    setErrors({});
    setAllPurities(false);
    setStep("form");
  }

  function showErrors(found: FieldErrors) {
    const first = firstError(found);
    if (!first) return;
    feel.wrong();
    setErrors(found);
    setReveal({ field: first, focus: true });
    AccessibilityInfo.announceForAccessibility(found[first] ?? "");
  }

  function check(): FieldErrors {
    const checked = validateHolding(toInput(values, stored), { today, memberIds: members.map((member) => member.id) });
    const found = checked.ok ? {} : errorTexts(checked.errors, values);
    const when = typedDate(values);
    return "error" in when ? { ...found, acquiredOn: when.error } : found;
  }

  async function save(another: boolean) {
    if (lock.current) return;
    const found = check();
    if (firstError(found)) {
      showErrors(found);
      return;
    }
    lock.current = true;
    setSaving(another ? "another" : "save");
    let done = false;
    try {
      const input = toInput(values, stored);
      let id = stored?.id;
      if (id === undefined) {
        const result = await addHolding(input);
        if (!result.ok) return showErrors(errorTexts(result.errors, values));
        id = result.value.id;
      } else {
        const result = await updateHolding(id, input);
        if (!result.ok) {
          const texts = errorTexts(result.errors, values);
          if (firstError(texts)) showErrors(texts);
          else Alert.alert("Couldn't save. This piece isn't here any more.");
          return;
        }
      }

      done = true;
      feel.done();
      showToast(`${isolate(values.name.trim())} saved`);
      if (!another) {
        if (!editing) setLanded(id);
        setSaved(true);
        return;
      }
      Keyboard.dismiss();
      setValues(nextValues(values));
      setErrors({});
      setChargesOpen(false);
      setMoreOpen(false);
      setAdded((count) => count + 1);
      setStep("kind");
    } catch {
      Alert.alert("Couldn't save. Try again.");
    } finally {
      setSaving(null);
      // A second tap still holds the old values, and would store the same piece again.
      if (!done) lock.current = false;
      else if (another) setTimeout(() => (lock.current = false), OPENING_MS);
    }
  }

  function next(from: InputKey) {
    const order = inputOrder(values, { charges: showCharges, more: showMore });
    const following = order[order.indexOf(from) + 1];
    if (!following) {
      Keyboard.dismiss();
      return;
    }
    inputs.current[following]?.focus();
    scrollTo(following);
  }

  /** A field's position, for scrolling to it. */
  const place = (field: FieldKey, children: ReactNode, grow = false) => (
    <View
      ref={(node) => {
        places.current[field] = node;
      }}
      collapsable={false}
      style={grow && styles.column}
    >
      {children}
    </View>
  );

  const inputProps = (field: InputKey) => ({
    ref: (node: TextFieldRef | null) => {
      inputs.current[field] = node;
    },
    onFocus: () => {
      focused.current = field;
    },
    returnKeyType: "next" as const,
    submitBehavior: "submit" as const,
    onSubmitEditing: () => next(field),
  });
  const textProps = (field: InputKey) => ({ ...inputProps(field), error: errors[field] });

  if (step !== "form") {
    const first = step === "kind";
    return (
      <Screen
        scrollRef={scroll}
        header={
          first ? (
            <SheetHeader title="Add gold" onClose={() => close()} />
          ) : (
            <View style={styles.header}>
              <Button
                title="Back"
                icon="back"
                variant="ghost"
                flush="left"
                onPress={() => setStep(editing ? "form" : "kind")}
              />
              <Button title="Close" variant="ghost" flush="right" onPress={() => close()} />
            </View>
          )
        }
      >
        {first && added > 0 ? (
          <Txt variant="small" color="textMuted" accessibilityLiveRegion="polite" style={styles.added}>
            {`${added} added`}
          </Txt>
        ) : null}
        {first ? (
          <KindStep
            owner={owner}
            onPick={(picked) => {
              if (picked !== "jewellery") return choose(picked, null);
              feel.choose();
              setStep("jewellery");
            }}
          />
        ) : (
          <JewelleryStep owner={owner} onPick={(type) => choose("jewellery", type)} />
        )}
      </Screen>
    );
  }

  const expanded = allPurities || (values.fineness !== null && !COMMON_PURITIES.includes(values.fineness));
  const piece =
    values.jewelleryType !== null
      ? JEWELLERY_TYPE_LABEL[values.jewelleryType]
      : kind === "jewellery"
        ? "Other jewellery"
        : KIND_LABEL[kind];

  return (
    <Screen
      scrollRef={scroll}
      header={<SheetHeader title={editing ? "Edit" : "Add gold"} onClose={() => close()} />}
      footer={
        <SaveBar
          editing={editing}
          typing={typing}
          saving={saving}
          onSave={() => void save(false)}
          onSaveAnother={() => void save(true)}
        />
      }
    >
      <View ref={content} collapsable={false} style={styles.form}>
        <View style={styles.picked}>
          <PiecePicture form={formOf(values)} owner={owner} size={76} />
          <View style={styles.column}>
            <Txt variant="heading" accessibilityRole="header">
              {piece}
            </Txt>
            {editing && kind !== "jewellery" ? null : (
              <Button
                title="Change"
                variant="ghost"
                flush="left"
                accessibilityLabel="Change what it is"
                onPress={() => setStep(kind === "jewellery" ? "jewellery" : "kind")}
              />
            )}
          </View>
          {added > 0 ? <Txt variant="small" color="textMuted">{`${added} added`}</Txt> : null}
        </View>

        {place(
          "name",
          <TextField
            {...textProps("name")}
            label="Name"
            autoCapitalize="sentences"
            maxLength={120}
            value={values.name}
            onChangeText={(name) => set({ name })}
          />,
        )}

        {kind === "manual"
          ? place(
              "currentValuePaise",
              <TextField
                {...textProps("currentValuePaise")}
                label="What it's worth now"
                prefix="₹"
                large
                keyboardType="decimal-pad"
                value={values.currentValue}
                onChangeText={(currentValue) => set({ currentValue })}
              />,
            )
          : place(
              "netWeightMg",
              <TextField
                {...textProps("netWeightMg")}
                label={kind === "sgb" ? "Units" : "Weight"}
                hint={
                  kind === "jewellery"
                    ? 'Gold only, without stones. Bills call it "Net wt".'
                    : kind === "sgb"
                      ? "1 unit is 1 gram"
                      : undefined
                }
                suffix={kind === "sgb" ? undefined : "g"}
                large
                keyboardType="decimal-pad"
                value={values.netWeight}
                onChangeText={(netWeight) => set({ netWeight })}
              />,
            )}

        {kind === "manual" || kind === "sgb"
          ? null
          : place(
              "fineness",
              <Field label="Purity" error={errors.fineness}>
                {expanded && kind !== "digital" ? (
                  <ChipGroup
                    label="Purity"
                    options={FINENESSES.map((value) => ({ value, label: formatPurity(value) }))}
                    value={values.fineness}
                    onChange={(fineness) => set({ fineness })}
                  />
                ) : (
                  <Segmented
                    label="Purity"
                    options={(kind === "digital" ? DIGITAL_PURITIES : COMMON_PURITIES).map((value) => ({
                      value,
                      label: karatLabel(value),
                      sub: String(value),
                    }))}
                    value={values.fineness}
                    onChange={(fineness) => {
                      feel.choose();
                      set({ fineness });
                    }}
                  />
                )}
                {expanded || kind === "digital" ? null : (
                  <Button title="Other purities" variant="ghost" flush="left" onPress={() => setAllPurities(true)} />
                )}
              </Field>,
            )}

        {place(
          "memberId",
          <Field label="Whose is it?" error={errors.memberId}>
            <ChipGroup
              label="Whose is it?"
              options={members.map((member) => ({
                value: member.id,
                label: member.name,
                dot: memberColor(member.index),
              }))}
              value={values.memberId}
              onChange={(memberId) => {
                feel.choose();
                set({ memberId });
              }}
              trailing={{ title: "Add member", icon: "plus", onPress: () => setAddingMember(true) }}
            />
          </Field>,
        )}

        {place(
          "acquisition",
          <Field label="How did you get it?" error={errors.acquisition}>
            <Segmented
              label="How did you get it?"
              options={HOW}
              value={values.acquisition}
              onChange={(acquisition) => {
                feel.choose();
                set({ acquisition });
              }}
            />
          </Field>,
        )}

        {place(
          "acquiredOn",
          <WhenFields
            values={values}
            onChange={set}
            today={today}
            error={errors.acquiredOn}
            yearInput={inputProps("acquiredOn")}
          />,
        )}

        {bought
          ? place(
              "purchasePricePaise",
              <TextField
                {...textProps("purchasePricePaise")}
                label="What did you pay?"
                optional
                hint="The full amount on the bill"
                prefix="₹"
                keyboardType="decimal-pad"
                value={values.price}
                onChangeText={(price) => set({ price })}
              />,
            )
          : null}

        {bought && hasCharges(kind) ? (
          showCharges ? (
            <View style={[styles.pair, stacked && styles.stacked]}>
              {place(
                "makingChargesPaise",
                <TextField
                  {...textProps("makingChargesPaise")}
                  label="Making charges"
                  prefix="₹"
                  keyboardType="decimal-pad"
                  value={values.makingCharges}
                  onChangeText={(makingCharges) => set({ makingCharges })}
                />,
                !stacked,
              )}
              {place(
                "gstPaise",
                <TextField
                  {...textProps("gstPaise")}
                  label="GST or tax"
                  prefix="₹"
                  keyboardType="decimal-pad"
                  value={values.gst}
                  onChangeText={(gst) => set({ gst })}
                />,
                !stacked,
              )}
            </View>
          ) : (
            <Button
              title="Add making charges and GST"
              icon="plus"
              variant="ghost"
              flush="left"
              onPress={() => {
                setChargesOpen(true);
                setReveal({ field: "makingChargesPaise", focus: true });
              }}
            />
          )
        ) : null}

        {estimate ? <EstimateBox {...estimate} /> : null}

        {showMore ? (
          <>
            {kind === "jewellery" ? (
              <>
                {place(
                  "grossWeightMg",
                  <TextField
                    {...textProps("grossWeightMg")}
                    label="Weight with stones"
                    optional
                    hint={'Bills call it "Gross wt".'}
                    suffix="g"
                    keyboardType="decimal-pad"
                    value={values.grossWeight}
                    onChangeText={(grossWeight) => set({ grossWeight })}
                  />,
                )}
                {place(
                  "huid",
                  <TextField
                    {...textProps("huid")}
                    label="HUID"
                    optional
                    hint="Six characters on the hallmark and the bill."
                    autoCapitalize="characters"
                    autoCorrect={false}
                    maxLength={6}
                    value={values.huid}
                    onChangeText={(huid) => set({ huid: huid.toUpperCase() })}
                  />,
                )}
              </>
            ) : null}
            {place(
              "seller",
              <TextField
                {...textProps("seller")}
                label="Bought from"
                optional
                value={values.seller}
                onChangeText={(seller) => set({ seller })}
              />,
            )}
            {place(
              "notes",
              <TextField
                {...textProps("notes")}
                label="Notes"
                optional
                multiline
                returnKeyType="default"
                submitBehavior="newline"
                onSubmitEditing={undefined}
                value={values.notes}
                onChangeText={(notes) => set({ notes })}
              />,
            )}
          </>
        ) : (
          <Button
            title={kind === "jewellery" ? "Add HUID, seller or notes" : "Add seller or notes"}
            icon="plus"
            variant="ghost"
            flush="left"
            onPress={() => {
              setMoreOpen(true);
              setReveal({ field: kind === "jewellery" ? "grossWeightMg" : "seller", focus: false });
            }}
          />
        )}
      </View>

      {addingMember ? (
        <AddMemberModal
          onClose={() => setAddingMember(false)}
          onAdded={(memberId) => {
            set({ memberId });
            setAddingMember(false);
          }}
        />
      ) : null}
    </Screen>
  );
}

function stepBefore(values: FormValues): Step {
  return values.kind === "jewellery" ? "jewellery" : "kind";
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: space[4], paddingTop: space[2] },
  added: { marginBottom: space[2] },
  form: { gap: 22 },
  picked: { flexDirection: "row", alignItems: "center", gap: 14 },
  pair: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  stacked: { flexDirection: "column", alignItems: "stretch" },
  column: { flex: 1 },
});
