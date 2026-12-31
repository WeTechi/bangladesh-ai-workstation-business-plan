"use client";

import { useState } from "react";
import { useStore } from "@/state/store";
import { SCENARIO_LABEL, TERM } from "@/lib/i18n";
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

const GRAIN_BN: Record<string, string> = {
  monthly: "মাসিক",
  quarterly: "ত্রৈমাসিক",
  annual: "বার্ষিক",
};

export default function FinancialProjection() {
  const { projection: p, t } = useStore();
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
        title={t("আর্থিক Projection", "Financial Projection")}
        subtitle={t(
          "পুরো বিবরণী, মাসে মাসে। প্রতিটি কলাম engine বর্তমান assumption থেকে হিসাব করে — কোনোটাই হাতে বসানো নয়।",
          "The full statement, month by month. Every column is produced by the engine from the current assumptions; none of it is typed in.",
        )}
        actions={
          <>
            {(["monthly", "quarterly", "annual"] as Grain[]).map((g) => (
              <Btn key={g} variant={grain === g ? "solid" : "ghost"} onClick={() => setGrain(g)}>
                {t(GRAIN_BN[g], g[0].toUpperCase() + g.slice(1))}
              </Btn>
            ))}
            <Btn onClick={exportCsv}>{t("CSV নামান", "Export CSV")}</Btn>
            <Btn onClick={() => window.print()}>{t("প্রিন্ট / PDF", "Print / PDF")}</Btn>
          </>
        }
      />

      <Card pad={false}>
        <div className="card-pad pb-0">
          <h3 className="text-sm font-semibold">
            {t(SCENARIO_LABEL[p.assumptions.scenarioId].bn, p.assumptions.scenarioLabel)} —{" "}
            {t(`${GRAIN_BN[grain]} বিবরণী`, `${grain} statement`)}
          </h3>
          <p className="dim text-xs mt-1 mb-3 leading-relaxed">
            {t(
              "Revenue হিসাবে ধরা হয় কাজ delivery-র সময়। Cost of sales-এ থাকে hardware, warranty সংরক্ষণ আর delivery team। বাকি সবাই operating expenses-এ।",
              "Revenue is recognised when delivered. Cost of sales carries the hardware, the warranty reserve and the delivery team. Operating expenses carry everyone else.",
            )}
          </p>
        </div>
        <div className="px-2 pb-2">
          <DataTable
            rows={periods}
            maxHeight="34rem"
            cols={[
              { key: "p", label: t("সময়কাল", "Period"), get: (r) => String(r.period) },
              { key: "pil", label: t("Pilot", "Pilots"), get: (r) => num(r.paidPilotsStarted as number, 1) },
              { key: "con", label: t("Contract", "Contracts"), get: (r) => num(r.contractsSigned as number, 2) },
              { key: "rev", label: t(TERM.revenue.bn, TERM.revenue.en), get: (r) => tk(r.revenueTotal as number) },
              { key: "hw", label: t("Hardware COGS", "Hardware COGS"), get: (r) => tk(r.cogsHardware as number) },
              { key: "wr", label: t("Warranty সংরক্ষণ", "Warranty reserve"), get: (r) => tk(r.warrantyReserve as number) },
              { key: "del", label: t("Delivery বেতন", "Delivery payroll"), get: (r) => tk(r.payrollDelivery as number) },
              { key: "sub", label: t("Subcontract", "Subcontract"), get: (r) => tk(r.subcontractCost as number) },
              { key: "cos", label: t("Cost of sales", "Cost of sales"), get: (r) => tk(r.costOfSalesTotal as number) },
              { key: "gp", label: t(TERM.grossProfit.bn, TERM.grossProfit.en), get: (r) => tk(r.grossProfit as number), negative: (r) => (r.grossProfit as number) < 0 },
              { key: "gm", label: "GM%", get: (r) => pct(r.grossMarginPct as number, 0) },
              { key: "ox", label: "Opex", get: (r) => tk(r.opexTotal as number) },
              { key: "eb", label: t(TERM.ebitda.bn, TERM.ebitda.en), get: (r) => tk(r.ebitda as number), negative: (r) => (r.ebitda as number) < 0 },
              { key: "dp", label: t("অবচয়", "Depreciation"), get: (r) => tk(r.depreciation as number) },
              { key: "tx", label: "Tax", get: (r) => tk(r.taxExpense as number) },
              { key: "np", label: t(TERM.netProfit.bn, TERM.netProfit.en), get: (r) => tk(r.netProfit as number), negative: (r) => (r.netProfit as number) < 0 },
              { key: "cc", label: t("মাস শেষে cash", "Closing cash"), get: (r) => tk(r.closingCash as number), negative: (r) => (r.closingCash as number) < 0 },
            ]}
          />
        </div>
      </Card>
    </div>
  );
}
