import { useMembers, usePiece, usePriceHistory } from "@/data";
import { close } from "@/lib/navigate";
import { EmptyState, Screen, SheetHeader } from "@/ui";

import { emptyValues, fromHolding } from "./form-values";
import { HoldingForm } from "./holding-form";

export type NewHoldingScreenProps = {
  /** The person to start with, when the screen before was showing only them. */
  owner?: string;
};

export function NewHoldingScreen({ owner }: NewHoldingScreenProps) {
  const members = useMembers();
  const history = usePriceHistory();
  if (members === undefined || history === undefined) return <Screen>{null}</Screen>;

  const start = members.find((member) => member.id === owner) ?? members.find((member) => member.relation === "self");
  return <HoldingForm stored={null} start={emptyValues(start?.id ?? null)} members={members} history={history} />;
}

export function EditHoldingScreen({ id }: { id: string }) {
  const piece = usePiece(id);
  const members = useMembers();
  const history = usePriceHistory();
  if (piece === undefined || members === undefined || history === undefined) return <Screen>{null}</Screen>;

  if (piece === null) {
    return (
      <Screen header={<SheetHeader title="Edit" onClose={() => close()} />}>
        <EmptyState title="This piece isn't here any more." />
      </Screen>
    );
  }
  // The form reads `start` once, so a change underneath doesn't overwrite what is typed.
  return (
    <HoldingForm stored={piece.holding} start={fromHolding(piece.holding)} members={members} history={history} />
  );
}
