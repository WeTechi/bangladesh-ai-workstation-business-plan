/**
 * Default assumption sets for the three scenarios.
 *
 * READ THIS BEFORE QUOTING ANY NUMBER FROM THIS APPLICATION.
 *
 * Nothing in this file is market research. Every value is an explicit,
 * editable business assumption chosen to be defensible, not to be flattering.
 * Where a figure could be mistaken for a researched fact it is called out in
 * `docs/03-market-and-evidence.md` under "Evidence policy".
 *
 * The three things most likely to be wrong, in order:
 *   1. Whether Tk 550,000 is our cost or the client's price. Unconfirmed.
 *   2. The conversion rate from a paid pilot to a signed project. No local
 *      precedent exists for enterprise AI deals of this shape in Bangladesh.
 *   3. Whether a corporate buyer will pay Tk 425,000 for implementation on top
 *      of the hardware. Untested until the first real quotation goes out.
 */

import type { Assumptions, ScenarioId } from "./types";

const PARTNERS = [
  {
    name: "Partner 1 — Technical",
    role: "AI solutions, architecture, deployment, integration, enterprise support",
    ownershipPct: 50,
    cashContribution: 500_000,
  },
  {
    name: "Partner 2 — Commercial",
    role: "Hardware procurement, vendor management, commercial operations, sales",
    ownershipPct: 50,
    cashContribution: 500_000,
  },
];

/** Shared across scenarios: the product, the terms and the tax regime do not change. */
function common(): Omit<Assumptions, "scenarioId" | "scenarioLabel" | "scenarioNote" | "pipeline" | "opex" | "hardware"> {
  return {
    projectionMonths: 36,
    startYear: 2027,
    startMonth: 1,
    totalInvestment: 1_000_000,
    partners: PARTNERS,
    services: {
      // A four-week paid proof of value on OUR demo unit. The client's own
      // documents, their own questions, a measured before/after. This is the
      // product that gets sold first; the workstation follows it.
      pilotPrice: 175_000,
      pilotEngineerDays: 12,

      // Deploy on the client's own unit: OS rebuild, inference stack, RAG
      // pipeline over their corpus, role-based access, logging, backup,
      // handover documentation.
      implementationPrice: 425_000,
      implementationEngineerDays: 26,

      consultingDayRate: 25_000,
      consultingBillableDaysPerMonth: 2,
      consultingStartMonth: 7,

      // Invoiced twelve months in advance, recognised one twelfth a month.
      amcAnnualPrice: 180_000,
      amcAttachRatePct: 85,
      amcEngineerDaysPerMonth: 0.6,

      // Managed private AI: we run it, tune it, swap models as better ones ship.
      managedMonthlyPrice: 25_000,
      managedAttachRatePct: 35,
      managedEngineerDaysPerMonth: 0.5,

      trainingSessionPrice: 40_000,
      trainingAttachRatePct: 60,

      // NON-SALARY cost of a delivery day only: site travel, consumables,
      // tooling. Delivery salary is charged separately as cost of sales.
      internalEngineerDayCost: 1_200,
      subcontractDayRate: 9_000,
      billableDaysPerEngineerMonth: 16,

      servicePaymentTerms: { onOrder: 40, onDelivery: 50, onAcceptance: 10 },
    },
    tax: {
      // Bangladesh non-listed company rate. ASSUMPTION — confirm the current
      // year's rate and conditions with the company's accountant before use.
      corporateTaxRatePct: 27.5,
      // Tax deducted at source by corporate clients on supplier invoices.
      // A cash-timing drag, recovered against the annual assessment.
      withholdingTaxPct: 10,
      taxSettlementEveryMonths: 3,
    },
  };
}

function hardware(secondDemoUnitMonth: number | null) {
  return {
    // The number on the table. Meaning UNCONFIRMED — see types.ts.
    unitPrice: 550_000,
    priceType: "cost" as const,
    // Zero by default because Partner 2 imports already and the figure is
    // expected to be landed Dhaka. Raise this if Tk 550,000 turns out to be
    // an ex-works or FOB price.
    importLogisticsPct: 0,
    // The full unit carries a one-year warranty serviced in Shenzhen. A dead
    // board means air freight and weeks of downtime, so every deal funds a
    // reserve. Without it an SLA is a promise we cannot keep.
    warrantyReservePct: 6,
    targetGrossMarginPct: 18,
    // The stock 1TB SSD cannot hold a working model library. gpt-oss:120b
    // alone is tens of gigabytes before any RAG index exists.
    ssdUpgradeCost: 22_000,
    // 140 W sustained, 160 W peak. A small online UPS, not a rack unit.
    upsCost: 28_000,
    accessoriesGrossMarginPct: 25,
    inventoryLeadTimeMonths: 1,
    demoUnitMonth: 1,
    demoUnitDepreciationMonths: 36,
    demoUnitPurchased: true,
    secondDemoUnitMonth,
    clientPaymentTerms: { onOrder: 50, onDelivery: 40, onAcceptance: 10 },
  };
}

export const SCENARIOS: Record<ScenarioId, Assumptions> = {
  conservative: {
    ...common(),
    scenarioId: "conservative",
    scenarioLabel: "Conservative",
    scenarioNote:
      "Enterprise buyers move slowly and the category is new, so most pilots stall at budget approval. Two projects a year. One engineer for the first eighteen months. The partners draw nothing until month 19.",
    hardware: hardware(null),
    pipeline: {
      leadsPerMonth: [
        { fromMonth: 1, leads: 0 },
        { fromMonth: 2, leads: 20 },
        { fromMonth: 10, leads: 30 },
        { fromMonth: 20, leads: 40 },
      ],
      leadToQualifiedPct: 45,
      qualifiedToMeetingPct: 50,
      meetingToDemoPct: 55,
      demoToPilotProposalPct: 45,
      pilotProposalToPaidPilotPct: 32,
      paidPilotToNegotiationPct: 65,
      negotiationToContractPct: 50,
      leadToPilotLagMonths: 4,
      pilotToProjectLagMonths: 3,
      implementationMonths: 3,
    },
    opex: {
      hires: [
        { role: "AI Engineer 1", monthlySalary: 90_000, startMonth: 4, billable: true },
        { role: "AI Engineer 2", monthlySalary: 85_000, startMonth: 22, billable: true },
      ],
      overhead: [
        { fromMonth: 1, amount: 22_000 },
        { fromMonth: 8, amount: 38_000 },
        { fromMonth: 18, amount: 62_000 },
        { fromMonth: 30, amount: 80_000 },
      ],
      marketingMonthly: 18_000,
      travelMonthly: 12_000,
      foundersDrawMonthly: 80_000,
      foundersDrawStartMonth: 19,
      setupCostOneOff: 85_000,
    },
  },

  base: {
    ...common(),
    scenarioId: "base",
    scenarioLabel: "Base Case",
    scenarioNote:
      "Partner 2's existing hardware-business relationships open doors, so leads are warm rather than cold. Roughly one paid pilot a month by year two and a 45% pilot-to-project conversion. Three engineers by month 22.",
    hardware: hardware(null),
    pipeline: {
      leadsPerMonth: [
        { fromMonth: 1, leads: 0 },
        { fromMonth: 2, leads: 25 },
        { fromMonth: 9, leads: 40 },
        { fromMonth: 18, leads: 55 },
        { fromMonth: 28, leads: 70 },
      ],
      leadToQualifiedPct: 50,
      qualifiedToMeetingPct: 55,
      meetingToDemoPct: 65,
      demoToPilotProposalPct: 50,
      pilotProposalToPaidPilotPct: 40,
      paidPilotToNegotiationPct: 75,
      negotiationToContractPct: 60,
      leadToPilotLagMonths: 3,
      pilotToProjectLagMonths: 2,
      implementationMonths: 3,
    },
    opex: {
      hires: [
        { role: "AI Engineer 1", monthlySalary: 95_000, startMonth: 3, billable: true },
        { role: "Sales / Pre-sales", monthlySalary: 70_000, startMonth: 8, billable: false },
        { role: "AI Engineer 2", monthlySalary: 90_000, startMonth: 11, billable: true },
        { role: "Admin / Accounts", monthlySalary: 35_000, startMonth: 14, billable: false },
        { role: "AI Engineer 3", monthlySalary: 90_000, startMonth: 22, billable: true },
      ],
      overhead: [
        { fromMonth: 1, amount: 25_000 },
        { fromMonth: 6, amount: 45_000 },
        { fromMonth: 13, amount: 75_000 },
        { fromMonth: 25, amount: 110_000 },
      ],
      marketingMonthly: 35_000,
      travelMonthly: 20_000,
      foundersDrawMonthly: 120_000,
      foundersDrawStartMonth: 13,
      setupCostOneOff: 85_000,
    },
  },

  optimistic: {
    ...common(),
    scenarioId: "optimistic",
    scenarioLabel: "Optimistic",
    scenarioNote:
      "A reference client lands in the first half and the category moves. Requires a dedicated salesperson from month 4 and a second demo unit by month 10 so pilots can run in parallel. Four engineers by month 20.",
    hardware: hardware(10),
    pipeline: {
      leadsPerMonth: [
        { fromMonth: 1, leads: 35 },
        { fromMonth: 6, leads: 55 },
        { fromMonth: 14, leads: 80 },
        { fromMonth: 24, leads: 110 },
      ],
      leadToQualifiedPct: 55,
      qualifiedToMeetingPct: 60,
      meetingToDemoPct: 70,
      demoToPilotProposalPct: 55,
      pilotProposalToPaidPilotPct: 45,
      paidPilotToNegotiationPct: 80,
      negotiationToContractPct: 65,
      leadToPilotLagMonths: 3,
      pilotToProjectLagMonths: 2,
      implementationMonths: 2,
    },
    opex: {
      hires: [
        { role: "AI Engineer 1", monthlySalary: 95_000, startMonth: 2, billable: true },
        { role: "Enterprise Sales", monthlySalary: 85_000, startMonth: 4, billable: false },
        { role: "AI Engineer 2", monthlySalary: 95_000, startMonth: 6, billable: true },
        { role: "Admin / Accounts", monthlySalary: 35_000, startMonth: 8, billable: false },
        { role: "AI Engineer 3", monthlySalary: 95_000, startMonth: 11, billable: true },
        { role: "Solutions Consultant", monthlySalary: 80_000, startMonth: 14, billable: false },
        { role: "AI Engineer 4", monthlySalary: 95_000, startMonth: 20, billable: true },
      ],
      overhead: [
        { fromMonth: 1, amount: 35_000 },
        { fromMonth: 4, amount: 70_000 },
        { fromMonth: 12, amount: 130_000 },
        { fromMonth: 24, amount: 190_000 },
      ],
      marketingMonthly: 60_000,
      travelMonthly: 35_000,
      foundersDrawMonthly: 160_000,
      foundersDrawStartMonth: 10,
      setupCostOneOff: 85_000,
    },
  },
};

export const SCENARIO_IDS: ScenarioId[] = ["conservative", "base", "optimistic"];

export function defaultAssumptions(id: ScenarioId = "base"): Assumptions {
  return structuredClone(SCENARIOS[id]);
}
