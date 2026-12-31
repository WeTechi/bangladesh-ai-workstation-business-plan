"use client";

import { useState } from "react";
import { useStore } from "@/state/store";
import { Banner, Btn, Card, DataTable, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { ChartFrame, FunnelBars, Lines, SERIES } from "@/components/charts";
import { downloadCsv, toCsv } from "@/lib/csv";
import { num, pct, tk } from "@/lib/format";
import { averageDealValue, customerAcquisitionCost, lifetimeValue, pipelineSnapshot } from "@/lib/finance/metrics";

/**
 * DEMO DATA. These are not real companies and no real prospect is named here.
 * The sector mix mirrors the target list in docs/03-market-and-evidence.md so the
 * board has something concrete to react to on day one.
 */
const DEMO_DEALS = [
  { name: "Private commercial bank — Dhaka", sector: "Banking", stage: "Technical Demo", value: 1_380_000, close: "M6" },
  { name: "Composite knit exporter — Gazipur", sector: "Garments", stage: "Discovery Meeting", value: 1_240_000, close: "M7" },
  { name: "Tier-2 ISP — Chattogram", sector: "ISP / Data centre", stage: "Pilot Proposal", value: 1_410_000, close: "M5" },
  { name: "NBFI — Motijheel", sector: "Financial services", stage: "Qualified Prospect", value: 1_380_000, close: "M9" },
  { name: "Pharmaceutical group", sector: "Manufacturing", stage: "Negotiation", value: 1_620_000, close: "M4" },
  { name: "Private university", sector: "Education", stage: "Lead", value: 980_000, close: "M11" },
  { name: "Software house — Banani", sector: "IT services", stage: "Technical Demo", value: 1_150_000, close: "M6" },
  { name: "Diagnostic chain", sector: "Healthcare", stage: "Lead", value: 1_050_000, close: "M12" },
];

export default function SalesPipeline() {
  const { projection: p } = useStore();
  const [month, setMonth] = useState(12);
  const stages = pipelineSnapshot(p, month);

  const pipelineValue = stages.slice(0, 6).reduce((s, x) => s + x.value, 0);
  const weighted = stages.slice(0, 6).reduce((s, x) => s + x.weightedValue, 0);
  const cac = customerAcquisitionCost(p.rows);
  const adv = averageDealValue(p);
  const ltv = lifetimeValue(p);

  const forecast = p.rows.map((r) => ({
    label: r.label,
    pilots: r.paidPilotsStarted,
    contracts: r.contractsSigned,
    golive: r.projectsGoLive,
  }));

  const pl = p.assumptions.pipeline;
  const conversions = [
    { from: "Lead", to: "Qualified Prospect", rate: pl.leadToQualifiedPct },
    { from: "Qualified Prospect", to: "Discovery Meeting", rate: pl.qualifiedToMeetingPct },
    { from: "Discovery Meeting", to: "Technical Demo", rate: pl.meetingToDemoPct },
    { from: "Technical Demo", to: "Pilot Proposal", rate: pl.demoToPilotProposalPct },
    { from: "Pilot Proposal", to: "Paid Pilot", rate: pl.pilotProposalToPaidPilotPct },
    { from: "Paid Pilot", to: "Negotiation", rate: pl.paidPilotToNegotiationPct },
    { from: "Negotiation", to: "Contract Signed", rate: pl.negotiationToContractPct },
  ];
  const endToEnd = conversions.reduce((s, c) => s * (c.rate / 100), 1) * 100;

  return (
    <div>
      <SectionHeader
        title="Sales Pipeline"
        subtitle="The funnel that drives every revenue number in this model. Change a conversion rate here and the whole projection moves — the pipeline is not a separate report, it is the input."
        actions={
          <>
            <label className="chip">
              Month
              <input
                type="range"
                min={1}
                max={p.assumptions.projectionMonths}
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="ml-2 w-28"
                aria-label="Pipeline snapshot month"
              />
              <span className="tnum ml-1">{month}</span>
            </label>
            <Btn
              onClick={() =>
                downloadCsv(
                  `pipeline-${p.assumptions.scenarioId}.csv`,
                  toCsv(stages as unknown as Record<string, unknown>[]),
                )
              }
            >
              Export CSV
            </Btn>
          </>
        }
      />

      <KpiGrid>
        <Kpi label={`Pipeline value, month ${month}`} value={tk(pipelineValue)} sub="Full contract value of everything before contract signature" />
        <Kpi label="Weighted pipeline value" value={tk(weighted)} tone="good" sub="Each stage discounted by its probability of closing" />
        <Kpi label="Average deal, first year" value={tk(adv)} sub={`Lifetime value ${tk(ltv)} over three years`} />
        <Kpi
          label="Customer acquisition cost"
          value={tk(cac)}
          tone={cac * 3 < ltv ? "good" : "warning"}
          sub={`LTV:CAC ratio ${num(ltv / cac, 1)}:1 — above 3:1 is healthy`}
        />
      </KpiGrid>

      <div className="grid gap-3 lg:grid-cols-2 mt-3">
        <ChartFrame
          title={`Funnel at month ${month}`}
          note="Deals at each stage, read from the lead cohort that would have reached it by now. One hue running light to dark, because the stages are ordered."
          height={340}
          tableView={
            <DataTable
              rows={stages}
              maxHeight="auto"
              cols={[
                { key: "i", label: "#", get: (r) => r.index },
                { key: "n", label: "Stage", get: (r) => r.name },
                { key: "c", label: "Deals", get: (r) => num(r.count, 2) },
                { key: "p", label: "Close probability", get: (r) => pct(r.closeProbabilityPct, 1) },
                { key: "v", label: "Value", get: (r) => tk(r.value) },
                { key: "w", label: "Weighted", get: (r) => tk(r.weightedValue) },
              ]}
            />
          }
        >
          <FunnelBars data={stages.map((s) => ({ name: s.name, count: s.count, weightedValue: s.weightedValue }))} />
        </ChartFrame>

        <Card>
          <h3 className="text-sm font-semibold mb-3">Stage-to-stage conversion</h3>
          <DataTable
            rows={conversions}
            maxHeight="auto"
            cols={[
              { key: "f", label: "From", get: (r) => r.from },
              { key: "t", label: "To", get: (r) => r.to },
              { key: "r", label: "Rate", get: (r) => pct(r.rate, 0) },
            ]}
          />
          <div className="mt-4 p-3 rounded-lg" style={{ background: "var(--surface-2)" }}>
            <div className="dim text-[0.7rem] font-semibold uppercase tracking-wider">End to end</div>
            <div className="text-lg font-semibold tnum mt-1">{pct(endToEnd, 2)}</div>
            <p className="muted text-xs mt-1.5 leading-relaxed">
              of leads become signed contracts. At the current lead volume that is{" "}
              {num(p.rows.reduce((s, r) => s + r.contractsSigned, 0), 1)} contracts over 36 months.
              To win one more contract a year, the team needs roughly{" "}
              {num(100 / endToEnd / 12, 0)} more leads a month — or a better conversion rate, which
              is cheaper.
            </p>
          </div>
        </Card>
      </div>

      <div className="mt-3">
        <ChartFrame
          title="Pilots, contracts and go-lives by month"
          note="Expected values from the funnel, not a list of named deals."
          tableView={
            <DataTable
              rows={forecast}
              cols={[
                { key: "m", label: "Month", get: (r) => r.label },
                { key: "p", label: "Paid pilots", get: (r) => num(r.pilots, 2) },
                { key: "c", label: "Contracts", get: (r) => num(r.contracts, 2) },
                { key: "g", label: "Go-lives", get: (r) => num(r.golive, 2) },
              ]}
            />
          }
        >
          <Lines
            data={forecast}
            valueKind="count"
            series={[
              { key: "pilots", name: "Paid pilots started", colour: SERIES[0] },
              { key: "contracts", name: "Contracts signed", colour: SERIES[2] },
              { key: "golive", name: "Go-lives", colour: SERIES[1] },
            ]}
          />
        </ChartFrame>
      </div>

      <Banner tone="info" title="The table below is demo data.">
        These are illustrative opportunities with invented names, included so the board has a
        concrete shape to argue with. Replace them with real prospects before this is shown to
        anyone outside the two partners.
      </Banner>

      <Card>
        <h3 className="text-sm font-semibold mb-3">Opportunity board — demo data</h3>
        <DataTable
          rows={DEMO_DEALS}
          maxHeight="auto"
          cols={[
            { key: "n", label: "Opportunity", get: (r) => r.name },
            { key: "s", label: "Sector", get: (r) => r.sector },
            { key: "st", label: "Stage", get: (r) => r.stage },
            { key: "v", label: "Deal value", get: (r) => tk(r.value) },
            { key: "c", label: "Expected close", get: (r) => r.close },
          ]}
        />
      </Card>
    </div>
  );
}
