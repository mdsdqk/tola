import { daysBetween, formatDate, formatRupees, type TimelineRange, valueOverTime } from "@tola/core";
import { useMemo, useState } from "react";

import type { Household, StoredRate } from "@/data";
import { feel } from "@/lib/feel";
import type { ColorValue } from "@/theme";
import { Section, Segmented, Txt, ValueChart } from "@/ui";

export type ValueOverTimeProps = {
  title: string;
  household: Pick<Household, "pieces" | "history" | "today">;
  rate: StoredRate;
  color: ColorValue;
};

const RANGES: { value: TimelineRange; label: string }[] = [
  { value: "1y", label: "1 year" },
  { value: "5y", label: "5 years" },
  { value: "all", label: "All" },
];

export function ValueOverTime({ title, household, rate, color }: ValueOverTimeProps) {
  const { pieces, history, today } = household;
  const [range, setRange] = useState<TimelineRange>("all");
  const timeline = useMemo(() => valueOverTime(pieces, history, rate, range, today), [pieces, history, rate, range, today]);
  const { points, dots, undatedCount } = timeline;

  const chart = useMemo(() => {
    const first = points[0]?.date ?? today;
    const place = ({ date, valuePaise }: { date: string; valuePaise: number }) => ({
      at: daysBetween(first, date),
      value: valuePaise,
    });
    return { points: points.map(place), dots: dots.map(place) };
  }, [points, dots, today]);

  // The points are up to months apart, so a day would claim too much.
  const when = (date: string) => formatDate(date.slice(0, 7));
  const start = points[0];
  const middle = points[Math.floor(points.length / 2)];
  const end = points[points.length - 1];
  const tick = (date: string | undefined) => (date ? formatDate(date.slice(0, range === "all" ? 4 : 7)) : "");

  return (
    <Section title={title}>
      <ValueChart
        points={chart.points}
        dots={chart.dots}
        color={color}
        hint="Slide along the line. Each dot is a piece you got."
        axis={[tick(start?.date), tick(middle?.date), "Today"]}
        describe={(index) => {
          const point = points[index];
          if (!point) return { figure: "", when: "" };
          return { figure: formatRupees(point.valuePaise), when: point.date === today ? "today" : `in ${when(point.date)}` };
        }}
        summary={
          start && end
            ? `${title}. ${formatRupees(start.valuePaise)} in ${when(start.date)}, ${formatRupees(end.valuePaise)} today.`
            : title
        }
      />
      {undatedCount > 0 ? (
        <Txt variant="small" color="textMuted" style={{ marginBottom: 14 }}>
          Pieces without a date are counted from the start.
        </Txt>
      ) : null}
      <Segmented
        label="How far back"
        options={RANGES}
        value={range}
        onChange={(next) => {
          feel.choose();
          setRange(next);
        }}
      />
    </Section>
  );
}
