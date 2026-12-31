/** Sales-pipeline and unit-economics metrics derived from a projection. */

import type { MonthRow, Projection } from "@/lib/types";

export interface PipelineStage {
  index: number;
  name: string;
  /** Deals at this stage in the selected month. */
  count: number;
  /** Probability a deal at this stage eventually closes. */
  closeProbabilityPct: number;
  /** Full contract value of the deals sitting here. */
  value: number;
  /** Value multiplied by close probability. */
  weightedValue: number;
}

/** Average first-year contract value: hardware bundle + implementation + training + AMC. */
export function averageDealValue(p: Projection): number {
  const s = p.assumptions.services;
  return (
    p.hardwareEconomics.bundleSell +
    s.implementationPrice +
    s.trainingSessionPrice * (s.trainingAttachRatePct / 100) +
    s.amcAnnualPrice * (s.amcAttachRatePct / 100)
  );
}

/** Three-year value of a customer, including AMC renewal and managed service. */
export function lifetimeValue(p: Projection, years = 3): number {
  const s = p.assumptions.services;
  const recurringPerYear =
    s.amcAnnualPrice * (s.amcAttachRatePct / 100) +
    s.managedMonthlyPrice * 12 * (s.managedAttachRatePct / 100);
  return averageDealValue(p) + recurringPerYear * (years - 1);
}

/**
 * Customer acquisition cost over a window.
 *
 * Counts only the money actually spent on winning business: marketing, travel
 * and the salary of people who are not delivering. Engineering salary is a
 * cost of delivery, not of acquisition, and folding it in here would flatter
 * the gross margin and inflate CAC at the same time.
 */
export function customerAcquisitionCost(rows: MonthRow[]): number {
  const won = rows.reduce((s, r) => s + r.contractsSigned, 0);
  if (won <= 0) return Number.POSITIVE_INFINITY;
  const spend = rows.reduce((s, r) => s + r.marketing + r.travel + r.payrollOpex, 0);
  return spend / won;
}

/**
 * A snapshot of what is sitting at each stage in a given month.
 *
 * The subtlety: the deals at "Qualified" this month are not the same deals as
 * the ones at "Lead" this month -- they entered the funnel earlier. Reading
 * every stage off the same month's leads would make the funnel look flat,
 * because expected value is conserved along a probability chain, and it would
 * also double-count one cohort across six rows. So each stage is read from the
 * lead cohort that would have reached it by now.
 */
export function pipelineSnapshot(p: Projection, month: number): PipelineStage[] {
  const row = p.rows.find((r) => r.month === month) ?? p.rows[p.rows.length - 1];
  if (!row) return [];
  const pl = p.assumptions.pipeline;
  const deal = averageDealValue(p);
  const pilot = p.assumptions.services.pilotPrice;
  const r = (v: number) => v / 100;

  const leadsAt = (m: number): number => {
    const found = p.rows.find((x) => x.month === m);
    return found ? found.leads : 0;
  };
  const preStageRates = [
    r(pl.leadToQualifiedPct),
    r(pl.qualifiedToMeetingPct),
    r(pl.meetingToDemoPct),
    r(pl.demoToPilotProposalPct),
    r(pl.pilotProposalToPaidPilotPct),
  ];
  // Stage i is reached roughly i/4 of the way through the lead-to-pilot lag.
  const cohortCount = (i: number): number => {
    const offset = Math.round((i * pl.leadToPilotLagMonths) / 4);
    let n = leadsAt(month - offset);
    for (let k = 0; k < i; k++) n *= preStageRates[k];
    return n;
  };

  // Probability of eventually closing, compounded forward from each stage.
  const toPilot = [
    r(pl.leadToQualifiedPct),
    r(pl.qualifiedToMeetingPct),
    r(pl.meetingToDemoPct),
    r(pl.demoToPilotProposalPct),
    r(pl.pilotProposalToPaidPilotPct),
  ];
  const afterPilot = r(pl.paidPilotToNegotiationPct) * r(pl.negotiationToContractPct);
  const forwardFrom = (i: number) =>
    toPilot.slice(i).reduce((acc, x) => acc * x, 1) * afterPilot;

  const stages: Omit<PipelineStage, "index" | "value" | "weightedValue">[] = [
    { name: "Lead", count: cohortCount(0), closeProbabilityPct: forwardFrom(0) * 100 },
    { name: "Qualified Prospect", count: cohortCount(1), closeProbabilityPct: forwardFrom(1) * 100 },
    { name: "Discovery Meeting", count: cohortCount(2), closeProbabilityPct: forwardFrom(2) * 100 },
    { name: "Technical Demo", count: cohortCount(3), closeProbabilityPct: forwardFrom(3) * 100 },
    { name: "Pilot Proposal", count: cohortCount(4), closeProbabilityPct: forwardFrom(4) * 100 },
    { name: "Negotiation", count: row.negotiations, closeProbabilityPct: r(pl.negotiationToContractPct) * 100 },
    { name: "Contract Signed", count: row.contractsSigned, closeProbabilityPct: 100 },
    { name: "Implementation", count: row.contractsSigned, closeProbabilityPct: 100 },
    { name: "Completed", count: row.projectsGoLive, closeProbabilityPct: 100 },
    { name: "Annual Support", count: row.activeAmc, closeProbabilityPct: 100 },
  ];

  return stages.map((st, i) => {
    // A deal before the paid pilot is worth the pilot fee plus what follows.
    const unitValue = i <= 4 ? pilot + deal : i === 9 ? p.assumptions.services.amcAnnualPrice : deal;
    const value = st.count * unitValue;
    return {
      ...st,
      index: i + 1,
      value,
      weightedValue: value * (st.closeProbabilityPct / 100),
    };
  });
}

export interface CapitalAllocation {
  label: string;
  amount: number;
  note: string;
}

/** How the Tk 1,000,000 is actually spent in the first six months. */
export function capitalAllocation(p: Projection): CapitalAllocation[] {
  const a = p.assumptions;
  const first6 = p.rows.slice(0, 6);
  const demo = a.hardware.demoUnitPurchased
    ? p.hardwareEconomics.landedCostPerUnit + p.hardwareEconomics.accessoriesCost
    : 0;
  const payroll = first6.reduce((s, r) => s + r.payroll, 0);
  const overhead = first6.reduce((s, r) => s + r.overhead + r.travel, 0);
  const marketing = first6.reduce((s, r) => s + r.marketing, 0);
  const inventory = first6.reduce((s, r) => s + r.cashToSuppliers, 0);
  const setup = a.opex.setupCostOneOff;
  const committed = demo + payroll + overhead + marketing + inventory + setup;

  return [
    { label: "Demo workstation (capex)", amount: demo, note: a.hardware.demoUnitPurchased ? "Bought outright" : "On consignment from Partner 2 — no cash out" },
    { label: "Company setup, one-off", amount: setup, note: "Registration, trade licence, BIN, branding, website" },
    { label: "Payroll, months 1-6", amount: payroll, note: "Excludes partner drawings" },
    { label: "Overhead and travel, months 1-6", amount: overhead, note: "Rent, internet, accounting, client visits" },
    { label: "Marketing, months 1-6", amount: marketing, note: "Collateral, events, content" },
    { label: "Stock purchases, months 1-6", amount: inventory, note: "Paid to supplier ahead of client delivery" },
    { label: "Unallocated working capital", amount: a.totalInvestment - committed, note: "What is left to absorb late payment and surprises" },
  ];
}
