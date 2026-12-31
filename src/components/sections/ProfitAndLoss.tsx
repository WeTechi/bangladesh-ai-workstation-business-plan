"use client";

import { useStore } from "@/state/store";
import { TERM } from "@/lib/i18n";
import { Card, DataTable, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { ChartFrame, Lines, SERIES } from "@/components/charts";
import { pct, rowLabel, tk } from "@/lib/format";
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

const LINES: { label: string; bn: string; key: keyof ReturnType<typeof yearTotals>; indent?: boolean; bold?: boolean; rule?: boolean }[] = [
  { label: "Revenue", bn: "Revenue", key: "revenue", bold: true },
  { label: "Hardware cost of goods", bn: "Hardware-এর কেনা দাম", key: "hardware", indent: true },
  { label: "Warranty reserve", bn: "Warranty সংরক্ষণ", key: "warranty", indent: true },
  { label: "Delivery team and direct cost", bn: "Delivery team ও সরাসরি খরচ", key: "delivery", indent: true },
  { label: "Subcontracted delivery", bn: "Subcontract করা কাজ", key: "subcontract", indent: true },
  { label: "Total cost of sales", bn: "মোট cost of sales", key: "costOfSales", rule: true },
  { label: "Gross profit", bn: "Gross profit", key: "grossProfit", bold: true },
  { label: "Sales and admin payroll", bn: "Sales ও admin বেতন", key: "payrollOpex", indent: true },
  { label: "Overhead", bn: "Overhead", key: "overhead", indent: true },
  { label: "Marketing", bn: "Marketing", key: "marketing", indent: true },
  { label: "Travel", bn: "যাতায়াত", key: "travel", indent: true },
  { label: "Partner drawings", bn: "Partner-দের তোলা টাকা", key: "draw", indent: true },
  { label: "One-off setup", bn: "একবারের setup খরচ", key: "setup", indent: true },
  { label: "Total operating expenses", bn: "মোট পরিচালন ব্যয়", key: "opex", rule: true },
  { label: "EBITDA", bn: "EBITDA", key: "ebitda", bold: true },
  { label: "Depreciation", bn: "অবচয় (depreciation)", key: "depreciation", indent: true },
  { label: "EBIT", bn: "EBIT", key: "ebit" },
  { label: "Corporate tax", bn: "Corporate tax", key: "tax", indent: true },
  { label: "Net profit", bn: "নিট মুনাফা", key: "net", bold: true },
];

export default function ProfitAndLoss() {
  const { projection: p, t } = useStore();
  const years = [1, 2, 3].filter((y) => p.rows.some((r) => r.year === y));
  const cols = years.map((y) => yearTotals(p.rows, y));
  const s = p.summary;

  const trend = p.rows.map((r) => ({
    label: rowLabel(r.label),
    revenue: r.revenueTotal,
    grossProfit: r.grossProfit,
    ebitda: r.ebitda,
    netProfit: r.netProfit,
  }));

  return (
    <div>
      <SectionHeader
        title={t("লাভ ও ক্ষতি", "Profit & Loss")}
        subtitle={t(
          "Accrual ভিত্তিতে। এটা লাভের হিসাব; নগদের হিসাব আলাদা pages-এ, আর শুরুর মাসগুলোয় সেটা একেবারে অন্য কথা বলে।",
          "Accrual basis. This is the profit statement; the cash statement is a different page and tells a different story in the early months.",
        )}
      />

      <KpiGrid>
        <Kpi
          label={t("Gross margin, ৩৬ মাস", "Gross margin, 36 months")}
          value={pct(s.grossMarginPct)}
          sub={t(`${tk(s.revenueTotal)}-এর উপর ${tk(s.grossProfitTotal)}`, `${tk(s.grossProfitTotal)} on ${tk(s.revenueTotal)}`)}
        />
        <Kpi
          label={t("EBITDA, ৩৬ মাস", "EBITDA, 36 months")}
          value={tk(s.ebitdaTotal)}
          tone={s.ebitdaTotal > 0 ? "good" : "critical"}
          sub={t("অবচয় ও tax-এর আগে", "Before depreciation and tax")}
        />
        <Kpi
          label={t("নিট মুনাফা, ৩৬ মাস", "Net profit, 36 months")}
          value={tk(s.netProfitTotal)}
          tone={s.netProfitTotal > 0 ? "good" : "critical"}
          sub={`Net margin ${pct(s.revenueTotal > 0 ? (s.netProfitTotal / s.revenueTotal) * 100 : 0)}`}
        />
        <Kpi
          label={t("প্রথম যে মাসে EBITDA positive", "First EBITDA-positive month")}
          value={s.operatingBreakEvenMonth === null ? "Never" : `Month ${s.operatingBreakEvenMonth}`}
          tone={s.operatingBreakEvenMonth === null ? "critical" : "good"}
          sub={t("Operating break-even", "Operating break-even")}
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
                      {t(l.bn, l.label)}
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
          title={t("মাসভিত্তিক Revenue, gross profit, EBITDA ও নিট মুনাফা", "Revenue, gross profit, EBITDA and net profit by month")}
          note={t("এই চারটা লাইন প্রায়ই একটার সাথে আরেকটা গুলিয়ে ফেলা হয়।", "Four lines that are routinely confused with one another.")}
          height={320}
          tableView={
            <DataTable
              rows={p.rows}
              cols={[
                { key: "m", label: t(TERM.month.bn, TERM.month.en), get: (r) => rowLabel(r.label) },
                { key: "r", label: t(TERM.revenue.bn, TERM.revenue.en), get: (r) => tk(r.revenueTotal) },
                { key: "g", label: t(TERM.grossProfit.bn, TERM.grossProfit.en), get: (r) => tk(r.grossProfit), negative: (r) => r.grossProfit < 0 },
                { key: "e", label: "EBITDA", get: (r) => tk(r.ebitda), negative: (r) => r.ebitda < 0 },
                { key: "n", label: t(TERM.netProfit.bn, TERM.netProfit.en), get: (r) => tk(r.netProfit), negative: (r) => r.netProfit < 0 },
              ]}
            />
          }
        >
          <Lines
            data={trend}
            zeroLine
            series={[
              { key: "revenue", name: t(TERM.revenue.bn, TERM.revenue.en), colour: SERIES[0] },
              { key: "grossProfit", name: t(TERM.grossProfit.bn, TERM.grossProfit.en), colour: SERIES[2] },
              { key: "ebitda", name: "EBITDA", colour: SERIES[3] },
              { key: "netProfit", name: t(TERM.netProfit.bn, TERM.netProfit.en), colour: SERIES[1] },
            ]}
          />
        </ChartFrame>
      </div>
    </div>
  );
}
