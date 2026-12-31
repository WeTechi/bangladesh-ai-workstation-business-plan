"use client";

import { useMemo } from "react";
import { useStore } from "@/state/store";
import { Banner, Card, DataTable, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { ChartFrame, Lines, SERIES } from "@/components/charts";
import { num, pct, tk } from "@/lib/format";
import { capitalAllocation } from "@/lib/finance/metrics";
import { project } from "@/lib/finance/engine";
import type { Assumptions } from "@/lib/types";

/**
 * Each lever is applied to a clone of the live assumptions and the model is
 * re-run, so the saving shown is measured rather than estimated.
 */
const LEVERS: { name: string; detail: string; apply: (a: Assumptions) => void }[] = [
  {
    name: "Take the demo unit on consignment",
    detail:
      "Partner 2 keeps ownership of the demo workstation; the company uses it for pilots and buys it only once it has been sold into a client. No cash leaves in month 1.",
    apply: (a) => {
      a.hardware.demoUnitPurchased = false;
    },
  },
  {
    name: "Order back-to-back against the client advance",
    detail:
      "Never place a supplier order until the client's advance has cleared. Lead time drops to zero in cash terms, because the client funds the stock.",
    apply: (a) => {
      a.hardware.inventoryLeadTimeMonths = 0;
    },
  },
  {
    name: "Raise the client advance to 60%",
    detail: "60% on order, 30% on delivery, 10% on acceptance instead of 50/40/10.",
    apply: (a) => {
      a.hardware.clientPaymentTerms = { onOrder: 60, onDelivery: 30, onAcceptance: 10 };
    },
  },
  {
    name: "Defer the partners' drawings to month 19",
    detail:
      "Both partners live on their existing income until the business is reliably EBITDA positive.",
    apply: (a) => {
      a.opex.foundersDrawStartMonth = 19;
    },
  },
];

export default function InvestmentPlanning() {
  const { projection: p, assumptions } = useStore();
  const s = p.summary;
  const alloc = capitalAllocation(p);

  const levers = useMemo(() => {
    const base = p.summary;
    const rows = LEVERS.map((l) => {
      const a = structuredClone(assumptions);
      l.apply(a);
      const r = project(a).summary;
      return {
        name: l.name,
        detail: l.detail,
        trough: r.lowestCash,
        gap: r.additionalFundingRequired,
        delta: r.lowestCash - base.lowestCash,
        payback: r.investmentPaybackMonth,
      };
    });
    const all = structuredClone(assumptions);
    LEVERS.forEach((l) => l.apply(all));
    const combined = project(all).summary;
    return {
      rows,
      combined: {
        name: "All four together",
        detail: "The recommended opening configuration.",
        trough: combined.lowestCash,
        gap: combined.additionalFundingRequired,
        delta: combined.lowestCash - base.lowestCash,
        payback: combined.investmentPaybackMonth,
      },
    };
  }, [assumptions, p.summary]);

  const cashCurve = p.rows.map((r) => ({ label: r.label, closing: r.closingCash }));
  const committed = alloc.filter((a) => a.label !== "Unallocated working capital");
  const totalCommitted = committed.reduce((x, a) => x + a.amount, 0);

  return (
    <div>
      <SectionHeader
        title="Investment Planning"
        subtitle={`How the Tk ${num(assumptions.totalInvestment)} is deployed, and what has to change for it to be enough.`}
      />

      <KpiGrid>
        <Kpi label="Total investment" value={tk(assumptions.totalInvestment)} sub={`${assumptions.partners.length} partners, ${assumptions.partners.map((x) => pct(x.ownershipPct, 0)).join(" / ")}`} />
        <Kpi
          label="Committed in months 1–6"
          value={tk(totalCommitted)}
          tone={totalCommitted > assumptions.totalInvestment ? "critical" : "neutral"}
          sub={`${pct((totalCommitted / assumptions.totalInvestment) * 100, 0)} of the capital`}
        />
        <Kpi
          label="Unallocated working capital"
          value={tk(assumptions.totalInvestment - totalCommitted)}
          tone={assumptions.totalInvestment - totalCommitted < 0 ? "critical" : "warning"}
          sub="The buffer for late payment and surprises"
        />
        <Kpi
          label="Runway on opening burn"
          value={`${num(s.monthsOfRunwayAtStart, 1)} months`}
          sub="Capital divided by the average operating cost of months 1–3"
        />
      </KpiGrid>

      <div className="grid gap-3 lg:grid-cols-2 mt-3">
        <Card>
          <h3 className="text-sm font-semibold mb-3">Capital allocation, months 1–6</h3>
          <DataTable
            rows={alloc}
            maxHeight="auto"
            cols={[
              { key: "l", label: "Use of funds", get: (r) => r.label },
              { key: "a", label: "Amount", get: (r) => tk(r.amount), negative: (r) => r.amount < 0 },
              { key: "n", label: "Note", get: (r) => r.note },
            ]}
          />
        </Card>

        <Card>
          <h3 className="text-sm font-semibold mb-3">Partner contributions</h3>
          <DataTable
            rows={assumptions.partners}
            maxHeight="auto"
            cols={[
              { key: "n", label: "Partner", get: (r) => r.name },
              { key: "o", label: "Ownership", get: (r) => pct(r.ownershipPct, 0) },
              { key: "c", label: "Cash in", get: (r) => tk(r.cashContribution) },
            ]}
          />
          <p className="dim text-xs mt-3 leading-relaxed">
            This money is financing, not income. It never appears in the revenue line, and the
            payback test on the ROI page asks whether the business has handed it back in cash.
          </p>
          <div className="mt-3 text-xs muted leading-relaxed">
            {assumptions.partners.map((x) => (
              <div key={x.name} className="mb-1.5">
                <span className="font-semibold">{x.name}</span> — {x.role}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Banner
        tone={levers.combined.gap === 0 ? "good" : "warning"}
        title={
          levers.combined.gap === 0
            ? "Four changes make the Tk 10,00,000 sufficient, with no extra capital."
            : "Even with all four changes the plan still needs more capital."
        }
      >
        Applying all four levers below moves the lowest cash balance from {tk(s.lowestCash)} to{" "}
        {tk(levers.combined.trough)}
        {levers.combined.payback !== null && (
          <> and brings payback forward to month {levers.combined.payback}</>
        )}
        . None of them costs anything; they are decisions about ownership, ordering and timing.
      </Banner>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">Cash levers, each measured on its own</h3>
        <DataTable
          rows={[...levers.rows, levers.combined]}
          maxHeight="auto"
          cols={[
            { key: "n", label: "Change", get: (r) => r.name },
            { key: "t", label: "Lowest cash", get: (r) => tk(r.trough), negative: (r) => r.trough < 0 },
            { key: "d", label: "Improvement", get: (r) => (r.delta > 0 ? `+${tk(r.delta)}` : tk(r.delta)) },
            { key: "g", label: "Still short by", get: (r) => (r.gap > 0 ? tk(r.gap) : "Nothing"), negative: (r) => r.gap > 0 },
            { key: "p", label: "Payback", get: (r) => (r.payback === null ? "Never" : `M${r.payback}`) },
          ]}
        />
        <div className="mt-4 space-y-2.5">
          {LEVERS.map((l) => (
            <div key={l.name} className="text-xs leading-relaxed">
              <span className="font-semibold">{l.name}.</span>{" "}
              <span className="muted">{l.detail}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-3">
        <ChartFrame
          title="Cash balance across 36 months"
          note="Anything below the zero line is a month the company cannot pay its bills."
          tableView={
            <DataTable
              rows={p.rows}
              cols={[
                { key: "m", label: "Month", get: (r) => r.label },
                { key: "o", label: "Opening", get: (r) => tk(r.openingCash), negative: (r) => r.openingCash < 0 },
                { key: "n", label: "Net", get: (r) => tk(r.netCashFlow), negative: (r) => r.netCashFlow < 0 },
                { key: "c", label: "Closing", get: (r) => tk(r.closingCash), negative: (r) => r.closingCash < 0 },
              ]}
            />
          }
        >
          <Lines
            data={cashCurve}
            zeroLine
            series={[{ key: "closing", name: "Closing cash", colour: SERIES[0] }]}
          />
        </ChartFrame>
      </div>
    </div>
  );
}
