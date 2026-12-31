"use client";

import { useStore } from "@/state/store";
import { TERM } from "@/lib/i18n";
import { Card, DataTable, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { ChartFrame, Lines, SERIES, StackedBars } from "@/components/charts";
import { pct, rowLabel, tk } from "@/lib/format";

const STREAMS = [
  { key: "hardware", name: "Hardware", bn: "Hardware", colour: SERIES[0], pick: (r: { revHardware: number }) => r.revHardware },
  { key: "implementation", name: "Implementation", bn: "Implementation", colour: SERIES[1], pick: (r: { revImplementation: number }) => r.revImplementation },
  { key: "recurring", name: "AMC + managed", bn: "AMC + managed", colour: SERIES[2], pick: (r: { revAmc: number; revManaged: number }) => r.revAmc + r.revManaged },
  { key: "pilots", name: "Paid pilots", bn: "টাকা নিয়ে করা pilot", colour: SERIES[3], pick: (r: { revPilot: number }) => r.revPilot },
  { key: "advisory", name: "Consulting + training", bn: "Consulting + training", colour: SERIES[4], pick: (r: { revConsulting: number; revTraining: number }) => r.revConsulting + r.revTraining },
];

export default function RevenueForecast() {
  const { projection: p, t } = useStore();

  const data = p.rows.map((r) => {
    const row: Record<string, string | number> = { label: rowLabel(r.label) };
    for (const s of STREAMS) row[s.key] = s.pick(r);
    return row;
  });

  const totals = STREAMS.map((s) => ({
    name: s.name,
    bn: s.bn,
    total: p.rows.reduce((x, r) => x + (s.pick(r) as number), 0),
  }));
  const grand = totals.reduce((x, row) => x + row.total, 0);

  const recurring = p.rows.map((r) => ({
    label: rowLabel(r.label),
    recurring: r.revAmc + r.revManaged,
    oneOff: r.revenueTotal - r.revAmc - r.revManaged,
  }));

  const last = p.rows[p.rows.length - 1];
  const recurringShare = last.revenueTotal > 0 ? ((last.revAmc + last.revManaged) / last.revenueTotal) * 100 : 0;

  return (
    <div>
      <SectionHeader
        title={t("Revenue পূর্বাভাস", "Revenue Forecast")}
        subtitle={t(
          "টাকা কোথা থেকে আসে, আর তার কতটুকু প্রতি মাসে ফিরে আসে। যে ব্যবসার revenue বেশিরভাগ hardware, সেটা একটা trading company; যার revenue বেশিরভাগ recurring, সেটার দাম আছে।",
          "Where the money comes from, and how much of it repeats. A business whose revenue is mostly hardware is a trading company; one whose revenue is mostly recurring is worth something.",
        )}
      />

      <KpiGrid>
        {totals.slice(0, 3).map((stream) => (
          <Kpi
            key={stream.name}
            label={t(stream.bn, stream.name)}
            value={tk(stream.total)}
            sub={t(
              `৩৬ মাসের revenue-র ${pct((stream.total / grand) * 100, 1)}`,
              `${pct((stream.total / grand) * 100, 1)} of 36-month revenue`,
            )}
          />
        ))}
        <Kpi
          label={t("৩৬ মাসে recurring-এর ভাগ", "Recurring share at month 36")}
          value={pct(recurringShare)}
          tone={recurringShare > 30 ? "good" : "warning"}
          sub={t(
            `শেষ মাসে ${tk(last.revenueTotal)}-এর মধ্যে ${tk(last.revAmc + last.revManaged)}`,
            `${tk(last.revAmc + last.revManaged)} of ${tk(last.revenueTotal)} in the final month`,
          )}
        />
      </KpiGrid>

      <div className="mt-3">
        <ChartFrame
          title={t("মাসভিত্তিক Revenue, stream অনুযায়ী", "Revenue by stream, by month")}
          note={t(
            "স্তরে স্তরে সাজানো। Hardware খাড়া খাড়া ওঠে কারণ contract সই হওয়ার মাসেই পুরোটা আসে; recurring স্তরটা কেবল বাড়তেই থাকে।",
            "Stacked. Hardware is spiky because it lands on contract signature; the recurring layer only ever grows.",
          )}
          height={340}
          tableView={
            <DataTable
              rows={p.rows}
              cols={[
                { key: "m", label: t(TERM.month.bn, TERM.month.en), get: (r) => rowLabel(r.label) },
                { key: "h", label: "Hardware", get: (r) => tk(r.revHardware) },
                { key: "i", label: "Implementation", get: (r) => tk(r.revImplementation) },
                { key: "a", label: "AMC", get: (r) => tk(r.revAmc) },
                { key: "mg", label: t("Managed", "Managed"), get: (r) => tk(r.revManaged) },
                { key: "p", label: "Pilots", get: (r) => tk(r.revPilot) },
                { key: "c", label: t("Consulting", "Consulting"), get: (r) => tk(r.revConsulting) },
                { key: "t", label: t("Training", "Training"), get: (r) => tk(r.revTraining) },
                { key: "x", label: "Total", get: (r) => tk(r.revenueTotal) },
              ]}
            />
          }
        >
          <StackedBars
            data={data}
            series={STREAMS.map(({ key, name, bn, colour }) => ({ key, name: t(bn, name), colour }))}
          />
        </ChartFrame>
      </div>

      <div className="grid gap-3 lg:grid-cols-2 mt-3">
        <ChartFrame
          title={t("Recurring বনাম এককালীন revenue", "Recurring against one-off revenue")}
          note={t(
            "যে মাসে দুটো লাইন কাটাকাটি করে, সেই মাস থেকে ব্যবসা আর deal-এর উপর দিন গুনে বাঁচে না।",
            "The crossover is the month the business stops living deal to deal.",
          )}
          tableView={
            <DataTable
              rows={recurring}
              cols={[
                { key: "m", label: t(TERM.month.bn, TERM.month.en), get: (r) => rowLabel(r.label) },
                { key: "r", label: t("Recurring", "Recurring"), get: (r) => tk(r.recurring) },
                { key: "o", label: t("এককালীন", "One-off"), get: (r) => tk(r.oneOff) },
              ]}
            />
          }
        >
          <Lines
            data={recurring}
            series={[
              { key: "oneOff", name: t("এককালীন", "One-off"), colour: SERIES[1] },
              { key: "recurring", name: t("Recurring", "Recurring"), colour: SERIES[2] },
            ]}
          />
        </ChartFrame>

        <Card>
          <h3 className="text-sm font-semibold mb-3">36-month revenue by stream</h3>
          <DataTable
            rows={totals}
            maxHeight="auto"
            cols={[
              { key: "n", label: "Stream", get: (r) => r.name },
              { key: "t", label: "36-month total", get: (r) => tk(r.total) },
              { key: "s", label: "Share", get: (r) => pct((r.total / grand) * 100, 1) },
            ]}
          />
          <p className="dim text-xs mt-3 leading-relaxed">
            An annual maintenance contract is invoiced twelve months in advance but appears here one
            twelfth at a time. The cash arrives in one lump; the revenue does not. Mixing the two is
            the most common way a plan like this overstates its first year.
          </p>
        </Card>
      </div>
    </div>
  );
}
