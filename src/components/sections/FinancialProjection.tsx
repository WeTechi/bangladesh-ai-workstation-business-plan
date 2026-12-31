"use client";

import { useState } from "react";
import { useStore } from "@/state/store";
import { Btn, Card, DataTable, SectionHeader } from "@/components/ui";
import { downloadCsv, toCsv } from "@/lib/csv";
import { num, pct, tk } from "@/lib/format";
import type { MonthRow } from "@/lib/types";

type Grain = "monthly" | "quarterly" | "annual";

function aggregate(rows: MonthRow[], grain: Grain) {
  if (grain === "monthly") return rows.map((r) => ({ key: r.label, rows: [r] }));
  const buckets = new Map<string, MonthRow[]>();
  for (const r of rows) {
    const key = grain === "quarterly" ? r.quarter : `Year ${r.year}`;
    const list = buckets.get(key) ?? [];
    list.push(r);
    buckets.set(key, list);
  }
  return [...buckets.entries()].map(([key, list]) => ({ key, rows: list }));
}

const SUM_FIELDS = [
  "revenueTotal", "cogsHardware", "warrantyReserve", "payrollDelivery", "directServiceCost",
  "subcontractCost", "costOfSalesTotal", "grossProfit", "opexTotal", "ebitda", "depreciation",
  "ebit", "taxExpense", "netProfit", "netCashFlow", "contractsSigned", "paidPilotsStarted",
] as const;

export default function FinancialProjection() {
  const { projection: p } = useStore();
  const [grain, setGrain] = useState<Grain>("monthly");

  const periods = aggregate(p.rows, grain).map((b) => {
    const out: Record<string, number | string> = { period: b.key };
    for (const f of SUM_FIELDS) out[f] = b.rows.reduce((s, r) => s + (r[f] as number), 0);
    out.closingCash = b.rows[b.rows.length - 1].closingCash;
    out.grossMarginPct =
      (out.revenueTotal as number) > 0
        ? ((out.grossProfit as number) / (out.revenueTotal as number)) * 100
        : 0;
    return out;
  });

  const exportCsv = () => {
    downloadCsv(
      `projection-${p.assumptions.scenarioId}-${grain}.csv`,
      toCsv(periods as unknown as Record<string, unknown>[]),
    );
  };

  return (
    <div>
      <SectionHeader
        title="Financial Projection"
        subtitle="The full statement, month by month. Every column is produced by the engine from the current assumptions; none of it is typed in."
        actions={
          <>
            {(["monthly", "quarterly", "annual"] as Grain[]).map((g) => (
              <Btn key={g} variant={grain === g ? "solid" : "ghost"} onClick={() => setGrain(g)}>
                {g[0].toUpperCase() + g.slice(1)}
              </Btn>
            ))}
            <Btn onClick={exportCsv}>Export CSV</Btn>
            <Btn onClick={() => window.print()}>Print / PDF</Btn>
          </>
        }
      />

      <Card pad={false}>
        <div className="card-pad pb-0">
          <h3 className="text-sm font-semibold">
            {p.assumptions.scenarioLabel} — {grain} statement
          </h3>
          <p className="dim text-xs mt-1 mb-3 leading-relaxed">
            Revenue is recognised when delivered. Cost of sales carries the hardware, the warranty
            reserve and the delivery team. Operating expenses carry everyone else.
          </p>
        </div>
        <div className="px-2 pb-2">
          <DataTable
            rows={periods}
            maxHeight="34rem"
            cols={[
              { key: "p", label: "Period", get: (r) => String(r.period) },
              { key: "pil", label: "Pilots", get: (r) => num(r.paidPilotsStarted as number, 1) },
              { key: "con", label: "Contracts", get: (r) => num(r.contractsSigned as number, 2) },
              { key: "rev", label: "Revenue", get: (r) => tk(r.revenueTotal as number) },
              { key: "hw", label: "Hardware COGS", get: (r) => tk(r.cogsHardware as number) },
              { key: "wr", label: "Warranty reserve", get: (r) => tk(r.warrantyReserve as number) },
              { key: "del", label: "Delivery payroll", get: (r) => tk(r.payrollDelivery as number) },
              { key: "sub", label: "Subcontract", get: (r) => tk(r.subcontractCost as number) },
              { key: "cos", label: "Cost of sales", get: (r) => tk(r.costOfSalesTotal as number) },
              { key: "gp", label: "Gross profit", get: (r) => tk(r.grossProfit as number), negative: (r) => (r.grossProfit as number) < 0 },
              { key: "gm", label: "GM%", get: (r) => pct(r.grossMarginPct as number, 0) },
              { key: "ox", label: "Opex", get: (r) => tk(r.opexTotal as number) },
              { key: "eb", label: "EBITDA", get: (r) => tk(r.ebitda as number), negative: (r) => (r.ebitda as number) < 0 },
              { key: "dp", label: "Depreciation", get: (r) => tk(r.depreciation as number) },
              { key: "tx", label: "Tax", get: (r) => tk(r.taxExpense as number) },
              { key: "np", label: "Net profit", get: (r) => tk(r.netProfit as number), negative: (r) => (r.netProfit as number) < 0 },
              { key: "cc", label: "Closing cash", get: (r) => tk(r.closingCash as number), negative: (r) => (r.closingCash as number) < 0 },
            ]}
          />
        </div>
      </Card>
    </div>
  );
}
