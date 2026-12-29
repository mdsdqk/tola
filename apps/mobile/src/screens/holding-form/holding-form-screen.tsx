import { router } from "expo-router";

import { useDeductions, useHolding, useLatestRate, useMembers } from "@/data";
import { EmptyState, Screen, SheetHeader } from "@/ui";

import { emptyValues, fromHolding } from "./form-values";
import { HoldingForm } from "./holding-form";

export function NewHoldingScreen() {
  const members = useMembers();
  const rate = useLatestRate();
  const deductions = useDeductions();
  if (members === undefined || rate === undefined || deductions === undefined) return <Screen>{null}</Screen>;

  const self = members.find((member) => member.relation === "self");
  return (
    <HoldingForm start={emptyValues(self?.id ?? null)} members={members} rate={rate} deductions={deductions} />
  );
}

export function EditHoldingScreen({ id }: { id: string }) {
  const row = useHolding(id);
  const members = useMembers();
  const rate = useLatestRate();
  const deductions = useDeductions();
  if (row === undefined || members === undefined || rate === undefined || deductions === undefined) {
    return <Screen>{null}</Screen>;
  }

  if (row === null) {
    return (
      <Screen header={<SheetHeader title="Edit holding" onClose={() => router.back()} />}>
        <EmptyState title="This holding isn't here any more." />
      </Screen>
    );
  }
  // The form reads `start` once, so a change underneath doesn't overwrite what is typed.
  return (
    <HoldingForm id={id} start={fromHolding(row.holding)} members={members} rate={rate} deductions={deductions} />
  );
}
