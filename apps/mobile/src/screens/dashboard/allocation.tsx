import { formatRupees, formatWeight, KIND_GROUP_LABEL } from "@tola/core";
import { router } from "expo-router";
import { useState } from "react";

import type { Dashboard } from "@/data";
import { plural } from "@/lib/plural";
import { useTheme } from "@/theme";
import { Row, Rows, Section, Segmented, ShareBar } from "@/ui";

import { purityParts } from "./purity-parts";

type By = "member" | "purity" | "kind";

const OPTIONS: { value: By; label: string }[] = [
  { value: "member", label: "Member" },
  { value: "purity", label: "Purity" },
  { value: "kind", label: "Kind" },
];

interface Part {
  key: string;
  label: string;
  note: string;
  share: number;
  color: string;
  onPress?: () => void;
}

function useParts({ summary, members }: Dashboard, by: By): Part[] {
  const theme = useTheme();

  if (by === "member") {
    return summary.byMember
      .filter((group) => group.holdingsCount > 0)
      .map((group) => ({
        key: group.memberId,
        label: group.name,
        note: plural(group.holdingsCount, "holding"),
        share: group.marketValuePaise,
        color: theme.memberColor(members.find((member) => member.id === group.memberId)?.index ?? 0),
        onPress: () => router.navigate({ pathname: "/holdings", params: { memberId: group.memberId } }),
      }));
  }

  if (by === "kind") {
    return summary.byKind.map((group, position) => ({
      key: group.kind,
      label: KIND_GROUP_LABEL[group.kind],
      note: plural(group.holdingsCount, "holding"),
      share: group.marketValuePaise,
      color: theme.shareColor(position),
      onPress: () => router.navigate({ pathname: "/holdings", params: { kind: group.kind } }),
    }));
  }

  const parts: Part[] = purityParts(summary.byFineness).map((part) => ({
    key: part.karat,
    label: part.karat,
    note: formatWeight(part.netWeightMg),
    share: part.marketValuePaise,
    color: theme.purityColor(Number.parseInt(part.karat, 10)),
  }));
  const manual = summary.byKind.find((group) => group.kind === "manual");
  if (manual) {
    parts.push({
      key: "none",
      label: "No purity",
      note: plural(manual.holdingsCount, "manual holding"),
      share: manual.marketValuePaise,
      color: theme.purityColor(null),
    });
  }
  return parts;
}

export function Allocation({ dashboard }: { dashboard: Dashboard }) {
  const [by, setBy] = useState<By>("member");
  const parts = useParts(dashboard, by);

  return (
    <Section
      title="Allocation"
      right={<Segmented compact label="Allocation by" options={OPTIONS} value={by} onChange={setBy} />}
    >
      <ShareBar parts={parts} />
      <Rows topRule={false}>
        {parts.map((part) => (
          <Row
            key={part.key}
            dot={part.color}
            label={part.label}
            note={part.note}
            value={formatRupees(part.share)}
            onPress={part.onPress}
          />
        ))}
      </Rows>
    </Section>
  );
}
