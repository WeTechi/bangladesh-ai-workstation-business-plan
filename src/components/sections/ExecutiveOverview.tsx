"use client";

import { useStore } from "@/state/store";
import { Banner, Card, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { AreaTrend, ChartFrame, GroupedBars, SERIES } from "@/components/charts";
import { DataTable } from "@/components/ui";
import { monthLabel, num, pct, tk, tkShort } from "@/lib/format";
import { averageDealValue, customerAcquisitionCost, lifetimeValue } from "@/lib/finance/metrics";
import type { ScenarioId } from "@/lib/types";

export default function ExecutiveOverview() {
  const { projection: p, allProjections } = useStore();
  const s = p.summary;

  const yearly = s.revenueByYear.map((rev, i) => ({
    label: `Year ${i + 1}`,
    revenue: rev,
    grossProfit: s.grossProfitByYear[i],
    ebitda: s.ebitdaByYear[i],
    netProfit: s.netProfitByYear[i],
  }));

  const trend = p.rows.map((r) => ({
    label: r.label,
    revenue: r.revenueTotal,
  }));

  const ids: ScenarioId[] = ["conservative", "base", "optimistic"];
  const compare = ids.map((id) => {
    const q = allProjections[id].summary;
    return {
      id,
      label: q.scenarioLabel,
      revenue: q.revenueTotal,
      net: q.netProfitTotal,
      payback: q.investmentPaybackMonth,
      trough: q.lowestCash,
      gap: q.additionalFundingRequired,
      projects: q.projectsWon,
    };
  });

  const solvent = s.additionalFundingRequired === 0;

  return (
    <div>
      <SectionHeader
        title="Executive Overview"
        subtitle={`${s.scenarioLabel} scenario, 36 months from January ${p.assumptions.startYear}. Every figure on this page is computed from the assumptions in Settings — change one and the whole model moves.`}
      />

      {!solvent && (
        <Banner tone="critical" title="This plan runs out of money before it works.">
          The lowest cash balance is {tk(s.lowestCash)} in month {s.lowestCashMonth}. On top of the{" "}
          {tk(p.assumptions.totalInvestment)} the partners are putting in, this version of the plan
          needs a further <strong>{tk(s.additionalFundingRequired)}</strong>. Investment Planning
          sets out four changes that close the gap without raising another taka.
        </Banner>
      )}

      {p.hardwareEconomics.costIsDerived && (
        <Banner tone="warning" title="The hardware cost in this model is derived, not confirmed.">
          Tk {num(p.assumptions.hardware.unitPrice)} is currently being read as the price the client
          pays. Our own cost has been backed out of the target margin, so every margin on this page
          is an assumption. Confirm with the hardware partner first.
        </Banner>
      )}

      <KpiGrid>
        <Kpi
          label="Revenue, 36 months"
          value={tk(s.revenueTotal)}
          sub={`Y1 ${tkShort(s.revenueByYear[0])} · Y2 ${tkShort(s.revenueByYear[1] ?? 0)} · Y3 ${tkShort(s.revenueByYear[2] ?? 0)}`}
        />
        <Kpi
          label="Net profit, 36 months"
          value={tk(s.netProfitTotal)}
          tone={s.netProfitTotal > 0 ? "good" : "critical"}
          sub={`Gross margin ${pct(s.grossMarginPct)} · EBITDA ${tkShort(s.ebitdaTotal)}`}
        />
        <Kpi
          label="Investment payback"
          value={monthLabel(s.investmentPaybackMonth)}
          tone={s.investmentPaybackMonth === null ? "critical" : "good"}
          sub={`Operating break-even ${monthLabel(s.operatingBreakEvenMonth).toLowerCase()}`}
        />
        <Kpi
          label="Lowest cash balance"
          value={tk(s.lowestCash)}
          tone={s.lowestCash < 0 ? "critical" : s.lowestCash < 200000 ? "warning" : "good"}
          sub={`Month ${s.lowestCashMonth} · closing ${tkShort(s.closingCash)}`}
        />
      </KpiGrid>

      <div className="grid gap-3 lg:grid-cols-3 mt-3">
        <Kpi label="Projects won in 36 months" value={num(s.projectsWon, 1)} sub="Expected value, not a count of signed names" />
        <Kpi label="Average first-year deal" value={tk(averageDealValue(p))} sub={`Lifetime value ${tkShort(lifetimeValue(p))} over three years`} />
        <Kpi label="Cost to acquire a customer" value={tk(customerAcquisitionCost(p.rows))} sub="Marketing, travel and non-delivery salary per signed contract" />
      </div>

      <div className="grid gap-3 lg:grid-cols-2 mt-3">
        <ChartFrame
          title="Revenue by month"
          note="Recognised revenue, not cash. Lumpy early, recurring later."
          tableView={
            <DataTable
              rows={p.rows}
              cols={[
                { key: "m", label: "Month", get: (r) => r.label },
                { key: "rev", label: "Revenue", get: (r) => tk(r.revenueTotal) },
                { key: "gp", label: "Gross profit", get: (r) => tk(r.grossProfit), negative: (r) => r.grossProfit < 0 },
                { key: "eb", label: "EBITDA", get: (r) => tk(r.ebitda), negative: (r) => r.ebitda < 0 },
              ]}
            />
          }
        >
          <AreaTrend data={trend} series={[{ key: "revenue", name: "Revenue", colour: SERIES[0] }]} />
        </ChartFrame>

        <ChartFrame
          title="Revenue, gross profit, EBITDA and net profit by year"
          note="Four different things. Revenue is what clients pay; net profit is what is left."
          tableView={
            <DataTable
              rows={yearly}
              cols={[
                { key: "y", label: "", get: (r) => r.label },
                { key: "r", label: "Revenue", get: (r) => tk(r.revenue) },
                { key: "g", label: "Gross profit", get: (r) => tk(r.grossProfit), negative: (r) => r.grossProfit < 0 },
                { key: "e", label: "EBITDA", get: (r) => tk(r.ebitda), negative: (r) => r.ebitda < 0 },
                { key: "n", label: "Net profit", get: (r) => tk(r.netProfit), negative: (r) => r.netProfit < 0 },
              ]}
            />
          }
        >
          <GroupedBars
            data={yearly}
            series={[
              { key: "revenue", name: "Revenue", colour: SERIES[0] },
              { key: "grossProfit", name: "Gross profit", colour: SERIES[2] },
              { key: "ebitda", name: "EBITDA", colour: SERIES[3] },
              { key: "netProfit", name: "Net profit", colour: SERIES[1] },
            ]}
          />
        </ChartFrame>
      </div>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">All three scenarios side by side</h3>
        <DataTable
          rows={compare}
          maxHeight="auto"
          cols={[
            { key: "s", label: "Scenario", get: (r) => r.label },
            { key: "rev", label: "Revenue 36m", get: (r) => tk(r.revenue) },
            { key: "net", label: "Net profit 36m", get: (r) => tk(r.net), negative: (r) => r.net < 0 },
            { key: "pj", label: "Projects", get: (r) => num(r.projects, 1) },
            { key: "pb", label: "Payback", get: (r) => (r.payback === null ? "Never" : `M${r.payback}`) },
            { key: "tr", label: "Lowest cash", get: (r) => tk(r.trough), negative: (r) => r.trough < 0 },
            { key: "gp", label: "Extra funding needed", get: (r) => (r.gap > 0 ? tk(r.gap) : "None"), negative: (r) => r.gap > 0 },
          ]}
        />
        <p className="dim text-xs mt-3 leading-relaxed">
          Scenario names describe sales performance, not luck. The difference between them is the
          number of leads worked and the rate at which pilots convert — both of which the partners
          control.
        </p>
      </Card>

      {s.warnings.length > 0 && (
        <Card className="mt-3">
          <h3 className="text-sm font-semibold mb-2">Model warnings</h3>
          <ul className="muted text-sm space-y-1.5 list-disc pl-5 leading-relaxed">
            {s.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
