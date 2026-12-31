"use client";

import { useStore } from "@/state/store";
import { Card, DataTable, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { ChartFrame, Lines, SERIES, StackedBars } from "@/components/charts";
import { pct, tk } from "@/lib/format";

const STREAMS = [
  { key: "hardware", name: "Hardware", colour: SERIES[0], pick: (r: { revHardware: number }) => r.revHardware },
  { key: "implementation", name: "Implementation", colour: SERIES[1], pick: (r: { revImplementation: number }) => r.revImplementation },
  { key: "recurring", name: "AMC + managed", colour: SERIES[2], pick: (r: { revAmc: number; revManaged: number }) => r.revAmc + r.revManaged },
  { key: "pilots", name: "Paid pilots", colour: SERIES[3], pick: (r: { revPilot: number }) => r.revPilot },
  { key: "advisory", name: "Consulting + training", colour: SERIES[4], pick: (r: { revConsulting: number; revTraining: number }) => r.revConsulting + r.revTraining },
];

export default function RevenueForecast() {
  const { projection: p } = useStore();

  const data = p.rows.map((r) => {
    const row: Record<string, string | number> = { label: r.label };
    for (const s of STREAMS) row[s.key] = s.pick(r);
    return row;
  });

  const totals = STREAMS.map((s) => ({
    name: s.name,
    total: p.rows.reduce((x, r) => x + (s.pick(r) as number), 0),
  }));
  const grand = totals.reduce((x, t) => x + t.total, 0);

  const recurring = p.rows.map((r) => ({
    label: r.label,
    recurring: r.revAmc + r.revManaged,
    oneOff: r.revenueTotal - r.revAmc - r.revManaged,
  }));

  const last = p.rows[p.rows.length - 1];
  const recurringShare = last.revenueTotal > 0 ? ((last.revAmc + last.revManaged) / last.revenueTotal) * 100 : 0;

  return (
    <div>
      <SectionHeader
        title="Revenue Forecast"
        subtitle="Where the money comes from, and how much of it repeats. A business whose revenue is mostly hardware is a trading company; one whose revenue is mostly recurring is worth something."
      />

      <KpiGrid>
        {totals.slice(0, 3).map((t) => (
          <Kpi key={t.name} label={t.name} value={tk(t.total)} sub={pct((t.total / grand) * 100, 1) + " of 36-month revenue"} />
        ))}
        <Kpi
          label="Recurring share at month 36"
          value={pct(recurringShare)}
          tone={recurringShare > 30 ? "good" : "warning"}
          sub={`${tk(last.revAmc + last.revManaged)} of ${tk(last.revenueTotal)} in the final month`}
        />
      </KpiGrid>

      <div className="mt-3">
        <ChartFrame
          title="Revenue by stream, by month"
          note="Stacked. Hardware is spiky because it lands on contract signature; the recurring layer only ever grows."
          height={340}
          tableView={
            <DataTable
              rows={p.rows}
              cols={[
                { key: "m", label: "Month", get: (r) => r.label },
                { key: "h", label: "Hardware", get: (r) => tk(r.revHardware) },
                { key: "i", label: "Implementation", get: (r) => tk(r.revImplementation) },
                { key: "a", label: "AMC", get: (r) => tk(r.revAmc) },
                { key: "mg", label: "Managed", get: (r) => tk(r.revManaged) },
                { key: "p", label: "Pilots", get: (r) => tk(r.revPilot) },
                { key: "c", label: "Consulting", get: (r) => tk(r.revConsulting) },
                { key: "t", label: "Training", get: (r) => tk(r.revTraining) },
                { key: "x", label: "Total", get: (r) => tk(r.revenueTotal) },
              ]}
            />
          }
        >
          <StackedBars data={data} series={STREAMS.map(({ key, name, colour }) => ({ key, name, colour }))} />
        </ChartFrame>
      </div>

      <div className="grid gap-3 lg:grid-cols-2 mt-3">
        <ChartFrame
          title="Recurring against one-off revenue"
          note="The crossover is the month the business stops living deal to deal."
          tableView={
            <DataTable
              rows={recurring}
              cols={[
                { key: "m", label: "Month", get: (r) => r.label },
                { key: "r", label: "Recurring", get: (r) => tk(r.recurring) },
                { key: "o", label: "One-off", get: (r) => tk(r.oneOff) },
              ]}
            />
          }
        >
          <Lines
            data={recurring}
            series={[
              { key: "oneOff", name: "One-off", colour: SERIES[1] },
              { key: "recurring", name: "Recurring", colour: SERIES[2] },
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
