import {
  ACQUISITION_LABEL,
  ACQUISITIONS,
  FINENESSES,
  indiaDate,
  JEWELLERY_TYPE_LABEL,
  JEWELLERY_TYPES,
  karatLabel,
  validateHolding,
  type Deductions,
  type Errors,
  type Fineness,
} from "@tola/core";
import { router, usePreventRemove } from "expo-router";
import { type ComponentRef, type ReactNode, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Alert,
  Keyboard,
  type ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

import { addHolding, type MemberRow, type StoredRate, updateHolding } from "@/data";
import { fieldMessage } from "@/lib/messages";
import { close } from "@/lib/navigate";
import { OPENING_MS } from "@/lib/once";
import { LARGE_TEXT, space, useTheme } from "@/theme";
import {
  ChipGroup,
  DateField,
  Field,
  formOf,
  KindPicker,
  Screen,
  Segmented,
  SheetHeader,
  TextField,
  type TextFieldRef,
  Txt,
} from "@/ui";

import { AddMemberModal } from "./add-member-modal";
import {
  changeKind,
  type FieldKey,
  firstError,
  GRAMS,
  type FormValues,
  hasMoreValue,
  type InputKey,
  inputOrder,
  isDirty,
  MORE_FIELDS,
  nextValues,
  pickType,
  preview,
  toInput,
  usable,
  worth,
} from "./form-values";
import { MoreDetails } from "./more-details";
import { SaveBar } from "./save-bar";

export type HoldingFormProps = {
  /** Set when editing. */
  id?: string;
  start: FormValues;
  members: MemberRow[];
  rate: StoredRate | null;
  deductions: Deductions;
};

const COMMON_PURITIES: Fineness[] = [999, 916, 750, 585];
const DIGITAL_PURITIES: Fineness[] = [999, 995];

const LABELS: Record<FieldKey, string> = {
  netWeightMg: "Net gold weight",
  currentValuePaise: "Current value",
  fineness: "Purity",
  name: "Name",
  memberId: "Owner",
  acquisition: "Acquired by",
  purchasePricePaise: "Price",
  acquiredOn: "Date",
  grossWeightMg: "Gross weight",
  huid: "HUID",
  makingChargesPaise: "Making charges",
  gstPaise: "GST",
  seller: "Seller",
  notes: "Notes",
};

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

export function HoldingForm({ id, start, members, rate, deductions }: HoldingFormProps) {
  const editing = id !== undefined;
  const theme = useTheme();
  const stacked = useWindowDimensions().fontScale >= LARGE_TEXT;
  const typing = useKeyboardOpen();

  const [initial, setInitial] = useState(start);
  const [values, setValues] = useState(start);
  /** Fields that failed a save. They are checked again as they change. */
  const [flagged, setFlagged] = useState<string[]>([]);
  const [saving, setSaving] = useState<"save" | "another" | null>(null);
  const [added, setAdded] = useState(0);
  const [moreOpen, setMoreOpen] = useState(() => editing && hasMoreValue(start));
  const [allPurities, setAllPurities] = useState(false);
  const [addingMember, setAddingMember] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [reveal, setReveal] = useState<{ field: FieldKey } | null>(null);

  const lock = useRef(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const content = useRef<ComponentRef<typeof View>>(null);
  const places = useRef<Partial<Record<FieldKey, ComponentRef<typeof View> | null>>>({});
  const inputs = useRef<Partial<Record<InputKey, TextFieldRef | null>>>({});
  const focused = useRef<InputKey | null>(null);

  const { kind } = values;
  const errors: Errors = {};
  if (flagged.length > 0) {
    const checked = validateHolding(toInput(values), {
      today: todayInIndia(),
      memberIds: members.map((member) => member.id),
    });
    if (!checked.ok) {
      for (const field of flagged) {
        const messages = checked.errors[field];
        if (messages) errors[field] = messages;
      }
    }
  }
  const message = (field: FieldKey) => fieldMessage(errors, field);
  const showMore = moreOpen || MORE_FIELDS.some((field) => errors[field]);

  usePreventRemove(!saved && !leaving && isDirty(values, initial), ({ repeat }) => {
    Alert.alert(editing ? "Discard your changes?" : "Discard this holding?", undefined, [
      { text: "Keep editing", style: "cancel" },
      {
        text: "Discard",
        style: "destructive",
        onPress: () => {
          setLeaving(true);
          repeat();
        },
      },
    ]);
  });

  // Leaves only after the render that lifts the guard above.
  useEffect(() => {
    if (saved) router.back();
  }, [saved]);

  function scrollTo(field: FieldKey) {
    const node = places.current[field];
    if (!node || !content.current) return;
    node.measureLayout(content.current, (_x, y) => scroll.current?.scrollTo({ y, animated: true }));
  }

  useEffect(() => {
    if (!reveal) return;
    // A frame later, so "More details" has been laid out if it just opened.
    const frame = requestAnimationFrame(() => scrollTo(reveal.field));
    return () => cancelAnimationFrame(frame);
  }, [reveal]);

  useEffect(() => {
    if (!typing) return;
    // The save bar shrinks as the keyboard opens, and Android has scrolled the label out of sight by then.
    const settled = setTimeout(() => {
      if (focused.current) scrollTo(focused.current);
    }, 100);
    return () => clearTimeout(settled);
  }, [typing]);

  function set(changes: Partial<FormValues>) {
    setValues((current) => ({ ...current, ...changes }));
  }

  async function save(another: boolean) {
    if (lock.current) return;
    lock.current = true;
    setSaving(another ? "another" : "save");
    let stored = false;
    try {
      const input = toInput(values);
      const result = id === undefined ? await addHolding(input) : await updateHolding(id, input);

      if (!result.ok) {
        const first = firstError(result.errors);
        if (!first) {
          Alert.alert("Couldn't save. This holding isn't here any more.");
          return;
        }
        setFlagged(Object.keys(result.errors));
        if (MORE_FIELDS.some((field) => result.errors[field])) setMoreOpen(true);
        setReveal({ field: first });
        AccessibilityInfo.announceForAccessibility(`${LABELS[first]}: ${fieldMessage(result.errors, first)}`);
        return;
      }

      stored = true;
      if (!another) {
        setSaved(true);
        return;
      }
      const next = nextValues(values);
      setInitial(next);
      setValues(next);
      setFlagged([]);
      setMoreOpen(false);
      setAdded((count) => count + 1);
      scroll.current?.scrollTo({ y: 0, animated: false });
      requestAnimationFrame(() => {
        const input = inputs.current[kind === "manual" ? "currentValuePaise" : "netWeightMg"];
        // Android won't reopen the keyboard for a field that still has focus.
        input?.blur();
        input?.focus();
      });
    } catch {
      Alert.alert("Couldn't save. Try again.");
    } finally {
      setSaving(null);
      // A second tap still holds the old values, and would store the same piece again.
      if (!stored) lock.current = false;
      else if (another) setTimeout(() => (lock.current = false), OPENING_MS);
    }
  }

  function next() {
    const order = inputOrder(kind, showMore);
    const at = focused.current ? order.indexOf(focused.current) : -1;
    const following = order[at + 1];
    if (at < 0 || !following) {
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

  const textProps = (field: InputKey) => ({
    ref: (node: TextFieldRef | null) => {
      inputs.current[field] = node;
    },
    onFocus: () => {
      focused.current = field;
    },
    error: message(field),
  });

  const expanded = allPurities || (values.fineness !== null && !COMMON_PURITIES.includes(values.fineness));
  const purities = kind === "digital" ? DIGITAL_PURITIES : expanded ? [...FINENESSES] : COMMON_PURITIES;

  return (
    <Screen
      scrollRef={scroll}
      header={
        <View style={[styles.header, { borderBottomColor: theme.color.frame }]}>
          <SheetHeader title={editing ? "Edit holding" : "Add holding"} onClose={() => close()} />
          {added > 0 ? (
            <Txt variant="small" color="textMuted" accessibilityLiveRegion="polite" style={styles.added}>
              {`${added} added`}
            </Txt>
          ) : null}
        </View>
      }
      footer={
        <SaveBar
          form={formOf(values)}
          worth={worth(kind, preview(values, rate, deductions), usable(values.netWeight, GRAMS))}
          editing={editing}
          typing={typing}
          saving={saving}
          onNext={next}
          onSave={() => void save(false)}
          onSaveAnother={() => void save(true)}
        />
      }
    >
      <View ref={content} collapsable={false} style={styles.form}>
        {editing ? null : (
          <KindPicker value={kind} onChange={(picked) => setValues((current) => changeKind(current, picked))} />
        )}

        {kind === "manual" ? (
          place(
            "currentValuePaise",
            <TextField
              {...textProps("currentValuePaise")}
              label="Current value"
              prefix="₹"
              large
              keyboardType="decimal-pad"
              value={values.currentValue}
              onChangeText={(currentValue) => set({ currentValue })}
            />,
          )
        ) : (
          place(
            "netWeightMg",
            <TextField
              {...textProps("netWeightMg")}
              label={kind === "jewellery" ? "Net gold weight" : kind === "sgb" ? "Units" : "Weight"}
              hint={
                kind === "jewellery"
                  ? 'Excludes stones. Shown as "Net wt" on bills.'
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
          )
        )}

        {kind === "manual" || kind === "sgb"
          ? null
          : place(
              "fineness",
              <Field label="Purity" error={message("fineness")}>
                <Segmented
                  label="Purity"
                  options={purities.map((value) => ({ value, label: karatLabel(value), sub: String(value) }))}
                  value={values.fineness}
                  onChange={(fineness) => set({ fineness })}
                  trailing={
                    kind === "digital" || expanded ? undefined : { title: "More", onPress: () => setAllPurities(true) }
                  }
                />
              </Field>,
            )}

        {kind === "jewellery" ? (
          <ChipGroup
            label="Type of jewellery"
            options={JEWELLERY_TYPES.map((value) => ({ value, label: JEWELLERY_TYPE_LABEL[value], emblem: value }))}
            value={values.jewelleryType}
            onChange={(type) => setValues((current) => pickType(current, type))}
          />
        ) : null}

        {place(
          "name",
          <TextField
            {...textProps("name")}
            label="Name"
            autoCapitalize="sentences"
            value={values.name}
            onChangeText={(name) => set({ name })}
          />,
        )}

        {place(
          "memberId",
          <Field label="Owner" error={message("memberId")}>
            <ChipGroup
              label="Owner"
              options={members.map((member) => ({
                value: member.id,
                label: member.name,
                dot: theme.memberColor(member.index),
              }))}
              value={values.memberId}
              onChange={(memberId) => set({ memberId })}
              trailing={{ title: "Add member", icon: "plus", onPress: () => setAddingMember(true) }}
            />
          </Field>,
        )}

        {place(
          "acquisition",
          <Field label="Acquired by" error={message("acquisition")}>
            <Segmented
              label="Acquired by"
              options={ACQUISITIONS.map((value) => ({ value, label: ACQUISITION_LABEL[value] }))}
              value={values.acquisition}
              onChange={(acquisition) => set({ acquisition })}
            />
          </Field>,
        )}

        <View style={[styles.pair, stacked && styles.stacked]}>
          {place(
            "purchasePricePaise",
            <TextField
              {...textProps("purchasePricePaise")}
              label="Price"
              optional
              prefix="₹"
              keyboardType="decimal-pad"
              value={values.price}
              onChangeText={(price) => set({ price })}
            />,
            !stacked,
          )}
          {place(
            "acquiredOn",
            <DateField
              label="Date"
              optional
              value={values.acquiredOn}
              onChange={(acquiredOn) => set({ acquiredOn })}
              max={todayInIndia()}
              error={message("acquiredOn")}
            />,
            !stacked,
          )}
        </View>

        <MoreDetails
          open={showMore}
          summary={kind === "jewellery" ? "Making charges, GST, HUID, seller" : "Seller, notes"}
          onToggle={() => setMoreOpen(!showMore)}
        >
          {kind === "jewellery" ? (
            <>
              {place(
                "grossWeightMg",
                <TextField
                  {...textProps("grossWeightMg")}
                  label="Gross weight"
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
                  hint="Six characters on the hallmark and the bill."
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={6}
                  value={values.huid}
                  onChangeText={(huid) => set({ huid: huid.toUpperCase() })}
                />,
              )}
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
              )}
              {place(
                "gstPaise",
                <TextField
                  {...textProps("gstPaise")}
                  label="GST"
                  prefix="₹"
                  keyboardType="decimal-pad"
                  value={values.gst}
                  onChangeText={(gst) => set({ gst })}
                />,
              )}
            </>
          ) : null}
          {place(
            "seller",
            <TextField
              {...textProps("seller")}
              label="Seller"
              value={values.seller}
              onChangeText={(seller) => set({ seller })}
            />,
          )}
          {place(
            "notes",
            <TextField
              {...textProps("notes")}
              label="Notes"
              multiline
              value={values.notes}
              onChangeText={(notes) => set({ notes })}
            />,
          )}
        </MoreDetails>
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

const styles = StyleSheet.create({
  header: { borderBottomWidth: 1, paddingBottom: space[1] },
  added: { paddingHorizontal: space[4] },
  form: { gap: space[4] },
  pair: { flexDirection: "row", alignItems: "flex-start", gap: space[3] },
  stacked: { flexDirection: "column", alignItems: "stretch" },
  column: { flex: 1 },
});
