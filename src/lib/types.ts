/**
 * Domain types for the Bangladesh AI Workstation business model.
 *
 * Every figure the dashboard shows is derived from an `Assumptions` object by
 * `src/lib/finance/engine.ts`. Nothing is hardcoded in the UI.
 *
 * Currency is BDT throughout. Percentages are stored as percent (12.5 == 12.5%),
 * never as fractions, so that the UI and the engine cannot disagree about units.
 */

/**
 * Warnings are emitted as a code plus its numbers, never as a finished
 * sentence.
 *
 * The engine is pure arithmetic and must stay that way: the moment it writes
 * prose, that prose is frozen in whatever language happened to be current
 * when the projection was computed, and a reader who switches language sees
 * stale English under Bengali figures. Codes also make the tests assert on
 * the condition rather than on wording, so rephrasing a message cannot break
 * a test.
 *
 * The matching sentences live in src/lib/warnings.ts, in both languages.
 */
export type WarningCode =
  | "cashNegative"
  | "thinCashBuffer"
  | "overCapacity"
  | "noDeliveryStaff"
  | "derivedHardwareCostMonth"
  | "derivedHardwareCostGlobal"
  | "fundingShortfall"
  | "paymentTermsSum"
  | "partnerCapitalMismatch"
  | "ownershipSum"
  | "quoteNoUnits"
  | "quoteNoServices"
  | "quoteHardwareHeavy"
  | "quoteThinHardwareMargin";

export type Warning = {
  code: WarningCode;
  /** Numbers the sentence needs. Formatted at render time, in the reader's language. */
  values?: Record<string, number>;
  /** A name the sentence needs, e.g. which payment-terms block is wrong. */
  subject?: string;
};

export type ScenarioId = "conservative" | "base" | "optimistic";

/**
 * The single most important unresolved input in this whole model.
 *
 * "cost"  -> Tk 550,000 is what WE pay the supplier, landed.
 * "sell"  -> Tk 550,000 is what the CLIENT pays, and our cost is unknown.
 *
 * The engine refuses to silently guess: when priceType is "sell" it derives an
 * implied cost from the target margin and raises a warning on every month row.
 */
export type HardwarePriceType = "cost" | "sell";

/** Share of an invoice collected on order / on delivery / on acceptance. Must sum to 100. */
export interface PaymentTerms {
  onOrder: number;
  onDelivery: number;
  onAcceptance: number;
}

export interface HardwareAssumptions {
  /** Tk 550,000 as given by the supplier. Meaning depends on priceType. */
  unitPrice: number;
  priceType: HardwarePriceType;
  /** Freight, duty, VAT at import, clearing, inland. Applied on top of unitPrice when priceType = "cost". */
  importLogisticsPct: number;
  /** Held back against RMA. The unit's warranty is serviced in China, so this is real money. */
  warrantyReservePct: number;
  /** Target GROSS MARGIN on the workstation (margin, not markup). */
  targetGrossMarginPct: number;
  /** The stock 1TB SSD cannot hold a model library. Every deployment gets an upgrade. */
  ssdUpgradeCost: number;
  /** 140 W sustained draw needs a small online UPS, not a 2 kVA rack unit. */
  upsCost: number;
  /** Gross margin on SSD + UPS and other accessories. */
  accessoriesGrossMarginPct: number;
  /** Months between paying the supplier and recognising the sale. Drives working capital. */
  inventoryLeadTimeMonths: number;
  /** Month the demo unit is acquired. Capitalised, depreciated, never sold as COGS. */
  demoUnitMonth: number;
  /** Set null to run the business on a consigned demo unit and keep the cash. */
  demoUnitDepreciationMonths: number;
  /** Buy the demo unit outright, or take it on consignment from the hardware partner. */
  demoUnitPurchased: boolean;
  /** Second demo unit for parallel pilots; null = never. */
  secondDemoUnitMonth: number | null;
  clientPaymentTerms: PaymentTerms;
}

export interface ServiceAssumptions {
  pilotPrice: number;
  pilotEngineerDays: number;
  implementationPrice: number;
  implementationEngineerDays: number;
  consultingDayRate: number;
  consultingBillableDaysPerMonth: number;
  consultingStartMonth: number;
  /** Annual Maintenance Contract, invoiced yearly in advance, recognised monthly. */
  amcAnnualPrice: number;
  amcAttachRatePct: number;
  amcEngineerDaysPerMonth: number;
  /** Managed AI service: monthly subscription, recognised monthly. */
  managedMonthlyPrice: number;
  managedAttachRatePct: number;
  managedEngineerDaysPerMonth: number;
  trainingSessionPrice: number;
  trainingAttachRatePct: number;
  /** Fully loaded internal cost of one engineer-day, used for direct service cost. */
  internalEngineerDayCost: number;
  /** Paid to an external contractor when in-house capacity runs out. */
  subcontractDayRate: number;
  billableDaysPerEngineerMonth: number;
  servicePaymentTerms: PaymentTerms;
}

/** Ten-stage B2B funnel. Rates are stage-to-stage, in percent. */
export interface PipelineAssumptions {
  /** Step schedule: { fromMonth, leads }. Value holds until the next entry. */
  leadsPerMonth: { fromMonth: number; leads: number }[];
  leadToQualifiedPct: number;
  qualifiedToMeetingPct: number;
  meetingToDemoPct: number;
  demoToPilotProposalPct: number;
  pilotProposalToPaidPilotPct: number;
  paidPilotToNegotiationPct: number;
  negotiationToContractPct: number;
  /** Months from a lead entering the funnel to a paid pilot starting. */
  leadToPilotLagMonths: number;
  /** Months from a paid pilot starting to the full project starting. */
  pilotToProjectLagMonths: number;
  /** Months from contract to go-live, i.e. when AMC and managed service begin. */
  implementationMonths: number;
}

export interface Hire {
  role: string;
  monthlySalary: number;
  startMonth: number;
  /** Does this person deliver billable engineering work? */
  billable: boolean;
}

export interface OpexAssumptions {
  hires: Hire[];
  /** Step schedule of non-payroll overhead: rent, internet, accounting, utilities. */
  overhead: { fromMonth: number; amount: number }[];
  marketingMonthly: number;
  travelMonthly: number;
  /** Combined monthly drawing for both partners, from foundersDrawStartMonth. */
  foundersDrawMonthly: number;
  foundersDrawStartMonth: number;
  /** One-off company registration, trade licence, BIN, branding, website. */
  setupCostOneOff: number;
}

export interface TaxAssumptions {
  /** Corporate income tax on profit, with loss carry-forward. */
  corporateTaxRatePct: number;
  /** Tax deducted at source by corporate clients from service invoices. A cash-timing drag. */
  withholdingTaxPct: number;
  /** Months between tax settlements. 3 = quarterly. */
  taxSettlementEveryMonths: number;
}

export interface Partner {
  name: string;
  role: string;
  ownershipPct: number;
  cashContribution: number;
}

export interface Assumptions {
  scenarioId: ScenarioId;
  scenarioLabel: string;
  scenarioNote: string;
  projectionMonths: number;
  startYear: number;
  startMonth: number;
  totalInvestment: number;
  partners: Partner[];
  hardware: HardwareAssumptions;
  services: ServiceAssumptions;
  pipeline: PipelineAssumptions;
  opex: OpexAssumptions;
  tax: TaxAssumptions;
}

export interface MonthRow {
  month: number;
  label: string;
  year: number;
  quarter: string;

  // --- Pipeline (expected values, not integers) ---
  leads: number;
  qualified: number;
  meetings: number;
  demos: number;
  pilotProposals: number;
  paidPilotsStarted: number;
  negotiations: number;
  contractsSigned: number;
  projectsGoLive: number;
  cumulativeProjects: number;
  activeAmc: number;
  activeManaged: number;

  // --- Revenue (recognised, accrual basis) ---
  revHardware: number;
  revPilot: number;
  revImplementation: number;
  revConsulting: number;
  revTraining: number;
  revAmc: number;
  revManaged: number;
  revenueTotal: number;

  // --- Cost of sales ---
  cogsHardware: number;
  warrantyReserve: number;
  /** Salary of billable delivery staff. A cost of sale, not an overhead. */
  payrollDelivery: number;
  /** Non-salary direct cost of a delivery day: site travel, consumables, tooling. */
  directServiceCost: number;
  subcontractCost: number;
  costOfSalesTotal: number;
  grossProfit: number;
  grossMarginPct: number;

  // --- Operating expenses ---
  /** Total salary bill, delivery plus non-delivery, for display only. */
  payroll: number;
  /** Salary of non-billable staff: sales, admin. The part inside opex. */
  payrollOpex: number;
  overhead: number;
  marketing: number;
  travel: number;
  foundersDraw: number;
  setupCost: number;
  opexTotal: number;

  // --- Profit ---
  ebitda: number;
  depreciation: number;
  ebit: number;
  taxExpense: number;
  netProfit: number;
  netMarginPct: number;

  // --- Capacity ---
  engineerDaysRequired: number;
  engineerDaysAvailable: number;
  capacityUtilisationPct: number;

  // --- Cash ---
  cashFromCustomers: number;
  withholdingTaxDeducted: number;
  cashToSuppliers: number;
  cashOpex: number;
  cashTaxPaid: number;
  cashCapex: number;
  cashFinancing: number;
  openingCash: number;
  netCashFlow: number;
  closingCash: number;
  /** Cumulative cash generated by the business, excluding the partners' capital. */
  cumulativeOperatingCash: number;
  inventoryValue: number;

  warnings: Warning[];
}

export interface ProjectionSummary {
  scenarioId: ScenarioId;
  scenarioLabel: string;
  revenueByYear: number[];
  grossProfitByYear: number[];
  ebitdaByYear: number[];
  netProfitByYear: number[];
  revenueTotal: number;
  grossProfitTotal: number;
  grossMarginPct: number;
  ebitdaTotal: number;
  netProfitTotal: number;
  /** First month with positive EBITDA. This is OPERATING break-even. */
  operatingBreakEvenMonth: number | null;
  /** First month cumulative net profit turns positive. */
  cumulativeProfitBreakEvenMonth: number | null;
  /** First month the business has returned the partners' capital in cash. INVESTMENT payback. */
  investmentPaybackMonth: number | null;
  /** Net profit over 36 months divided by capital invested. */
  roiPct: number;
  lowestCash: number;
  lowestCashMonth: number;
  /** Extra capital needed beyond the Tk 1,000,000 if cash ever goes negative. */
  additionalFundingRequired: number;
  closingCash: number;
  monthsOfRunwayAtStart: number;
  projectsWon: number;
  amcAtEnd: number;
  arpaAtEnd: number;
  warnings: Warning[];
}

export interface Projection {
  assumptions: Assumptions;
  rows: MonthRow[];
  summary: ProjectionSummary;
  /** Derived hardware economics, exposed so the UI never recomputes them. */
  hardwareEconomics: HardwareEconomics;
}

export interface HardwareEconomics {
  priceType: HardwarePriceType;
  /** What we pay, landed, per workstation. Derived when priceType = "sell". */
  landedCostPerUnit: number;
  /** What the client pays for the workstation line. */
  sellPricePerUnit: number;
  accessoriesCost: number;
  accessoriesSell: number;
  /** Total hardware bundle the client is invoiced. */
  bundleSell: number;
  bundleCost: number;
  grossProfitPerUnit: number;
  grossMarginPct: number;
  markupPct: number;
  warrantyReservePerUnit: number;
  costIsDerived: boolean;
}
