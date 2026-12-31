"use client";

import { useStore } from "@/state/store";
import { Card, DataTable, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { ChartFrame, Lines, SERIES } from "@/components/charts";
import { pct, tk } from "@/lib/format";
import type { MonthRow } from "@/lib/types";

function yearTotals(rows: MonthRow[], year: number) {
  const r = rows.filter((x) => x.year === year);
  const sum = (f: (x: MonthRow) => number) => r.reduce((s, x) => s + f(x), 0);
  return {
    revenue: sum((x) => x.revenueTotal),
    hardware: sum((x) => x.cogsHardware),
    warranty: sum((x) => x.warrantyReserve),
    delivery: sum((x) => x.payrollDelivery + x.directServiceCost),
    subcontract: sum((x) => x.subcontractCost),
    costOfSales: sum((x) => x.costOfSalesTotal),
    grossProfit: sum((x) => x.grossProfit),
    payrollOpex: sum((x) => x.payrollOpex),
    overhead: sum((x) => x.overhead),
    marketing: sum((x) => x.marketing),
    travel: sum((x) => x.travel),
    draw: sum((x) => x.foundersDraw),
    setup: sum((x) => x.setupCost),
    opex: sum((x) => x.opexTotal),
    ebitda: sum((x) => x.ebitda),
    depreciation: sum((x) => x.depreciation),
    ebit: sum((x) => x.ebit),
    tax: sum((x) => x.taxExpense),
    net: sum((x) => x.netProfit),
  };
}

const LINES: { label: string; key: keyof ReturnType<typeof yearTotals>; indent?: boolean; bold?: boolean; rule?: boolean }[] = [
  { label: "Revenue", key: "revenue", bold: true },
  { label: "Hardware cost of goods", key: "hardware", indent: true },
  { label: "Warranty reserve", key: "warranty", indent: true },
  { label: "Delivery team and direct cost", key: "delivery", indent: true },
  { label: "Subcontracted delivery", key: "subcontract", indent: true },
  { label: "Total cost of sales", key: "costOfSales", rule: true },
  { label: "Gross profit", key: "grossProfit", bold: true },
  { label: "Sales and admin payroll", key: "payrollOpex", indent: true },
  { label: "Overhead", key: "overhead", indent: true },
  { label: "Marketing", key: "marketing", indent: true },
  { label: "Travel", key: "travel", indent: true },
  { label: "Partner drawings", key: "draw", indent: true },
  { label: "One-off setup", key: "setup", indent: true },
  { label: "Total operating expenses", key: "opex", rule: true },
  { label: "EBITDA", key: "ebitda", bold: true },
  { label: "Depreciation", key: "depreciation", indent: true },
  { label: "EBIT", key: "ebit" },
  { label: "Corporate tax", key: "tax", indent: true },
  { label: "Net profit", key: "net", bold: true },
];

export default function ProfitAndLoss() {
  const { projection: p } = useStore();
  const years = [1, 2, 3].filter((y) => p.rows.some((r) => r.year === y));
  const cols = years.map((y) => yearTotals(p.rows, y));
  const s = p.summary;

  const trend = p.rows.map((r) => ({
    label: r.label,
    revenue: r.revenueTotal,
    grossProfit: r.grossProfit,
    ebitda: r.ebitda,
    netProfit: r.netProfit,
  }));

  return (
    <div>
      <SectionHeader
        title="Profit & Loss"
        subtitle="Accrual basis. This is the profit statement; the cash statement is a different page and tells a different story in the early months."
      />

      <KpiGrid>
        <Kpi label="Gross margin, 36 months" value={pct(s.grossMarginPct)} sub={`${tk(s.grossProfitTotal)} on ${tk(s.revenueTotal)}`} />
        <Kpi label="EBITDA, 36 months" value={tk(s.ebitdaTotal)} tone={s.ebitdaTotal > 0 ? "good" : "critical"} sub="Before depreciation and tax" />
        <Kpi label="Net profit, 36 months" value={tk(s.netProfitTotal)} tone={s.netProfitTotal > 0 ? "good" : "critical"} sub={`Net margin ${pct(s.revenueTotal > 0 ? (s.netProfitTotal / s.revenueTotal) * 100 : 0)}`} />
        <Kpi
          label="First EBITDA-positive month"
          value={s.operatingBreakEvenMonth === null ? "Never" : `Month ${s.operatingBreakEvenMonth}`}
          tone={s.operatingBreakEvenMonth === null ? "critical" : "good"}
          sub="Operating break-even"
        />
      </KpiGrid>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">Annual profit and loss</h3>
        <div className="scroll-x">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">Line</th>
                {years.map((y) => (
                  <th key={y} scope="col">Year {y}</th>
                ))}
                <th scope="col">36 months</th>
              </tr>
            </thead>
            <tbody>
              {LINES.map((l) => {
                const total = cols.reduce((s2, c) => s2 + c[l.key], 0);
                return (
                  <tr key={l.label} style={l.rule ? { borderTop: "1px solid var(--border-strong)" } : undefined}>
                    <td style={{ paddingLeft: l.indent ? "1.6rem" : undefined, fontWeight: l.bold ? 600 : undefined }}>
                      {l.label}
                    </td>
                    {cols.map((c, i) => (
                      <td key={i} className={c[l.key] < 0 ? "neg" : undefined} style={{ fontWeight: l.bold ? 600 : undefined }}>
                        {tk(c[l.key])}
                      </td>
                    ))}
                    <td className={total < 0 ? "neg" : undefined} style={{ fontWeight: l.bold ? 600 : undefined }}>
                      {tk(total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="dim text-xs mt-3 leading-relaxed">
          The warranty reserve sits in cost of sales on purpose. The workstation carries a one-year
          full-unit warranty serviced by the manufacturer abroad, so a failed board is freight and
          weeks of downtime. Funding that from each deal is the only way an SLA can be offered
          honestly.
        </p>
      </Card>

      <div className="mt-3">
        <ChartFrame
          title="Revenue, gross profit, EBITDA and net profit by month"
          note="Four lines that are routinely confused with one another."
          height={320}
          tableView={
            <DataTable
              rows={p.rows}
              cols={[
                { key: "m", label: "Month", get: (r) => r.label },
                { key: "r", label: "Revenue", get: (r) => tk(r.revenueTotal) },
                { key: "g", label: "Gross profit", get: (r) => tk(r.grossProfit), negative: (r) => r.grossProfit < 0 },
                { key: "e", label: "EBITDA", get: (r) => tk(r.ebitda), negative: (r) => r.ebitda < 0 },
                { key: "n", label: "Net profit", get: (r) => tk(r.netProfit), negative: (r) => r.netProfit < 0 },
              ]}
            />
          }
        >
          <Lines
            data={trend}
            zeroLine
            series={[
              { key: "revenue", name: "Revenue", colour: SERIES[0] },
              { key: "grossProfit", name: "Gross profit", colour: SERIES[2] },
              { key: "ebitda", name: "EBITDA", colour: SERIES[3] },
              { key: "netProfit", name: "Net profit", colour: SERIES[1] },
            ]}
          />
        </ChartFrame>
      </div>
    </div>
  );
}
