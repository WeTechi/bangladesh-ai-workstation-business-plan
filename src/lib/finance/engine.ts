/**
 * The 36-month projection engine.
 *
 * Accounting rules this engine follows, because getting them wrong is how a
 * plan ends up lying to the people who rely on it:
 *
 *  1. Revenue is recognised when the work is delivered. Cash is counted when it
 *     arrives. The two are tracked separately and never added together.
 *  2. An AMC is invoiced for twelve months in advance but recognised at one
 *     twelfth a month. The annual invoice appears once in cash and never once
 *     in revenue.
 *  3. Workstations bought for stock are a cash outflow when we pay the
 *     supplier and a cost of sales only when the unit is sold. They sit on the
 *     balance sheet as inventory in between.
 *  4. The demo unit is capital expenditure. It is depreciated. It is never a
 *     cost of sales, because it is never sold.
 *  5. The partners' Tk 1,000,000 is financing. It is not revenue, not income,
 *     and not profit. It only ever appears in the financing line of cash flow.
 *  6. Operating break-even (EBITDA turns positive) and investment payback (the
 *     business has handed back the capital in cash) are different events and
 *     are reported separately.
 */

import type {
  Assumptions,
  HardwareEconomics,
  MonthRow,
  PaymentTerms,
  Projection,
  ProjectionSummary,
} from "@/lib/types";
import { costFromPriceAndMargin, priceFromCostAndMargin } from "./pricing";

const QUARTERS = ["Q1", "Q2", "Q3", "Q4"];
const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function zeros(n: number): number[] {
  return new Array<number>(n).fill(0);
}

/** Add `amount` to `arr` at month index `m` (1-based), ignoring out-of-range months. */
function addAt(arr: number[], month: number, amount: number): void {
  if (month >= 1 && month <= arr.length) arr[month - 1] += amount;
}

/**
 * Add `amount` at month `m`, but never lose it off the front of the timeline.
 *
 * Stock ordered before the business opens still has to be paid for out of the
 * opening capital. Silently dropping that outflow would understate how much
 * cash the plan actually needs, which is the exact failure this model exists
 * to prevent.
 */
function addAtClamped(arr: number[], month: number, amount: number): void {
  if (amount === 0) return;
  if (month < 1) {
    arr[0] += amount;
    return;
  }
  if (month <= arr.length) arr[month - 1] += amount;
}

/** Spread an invoice across months according to payment terms, relative to month `m`. */
function collect(
  arr: number[],
  month: number,
  amount: number,
  terms: PaymentTerms,
): void {
  addAt(arr, month, (amount * terms.onOrder) / 100);
  addAt(arr, month + 1, (amount * terms.onDelivery) / 100);
  addAt(arr, month + 2, (amount * terms.onAcceptance) / 100);
}

/** Expand a step schedule ({fromMonth, value}) into a per-month array. */
function stepSchedule(
  steps: { fromMonth: number; value: number }[],
  months: number,
): number[] {
  const sorted = [...steps].sort((a, b) => a.fromMonth - b.fromMonth);
  const out = zeros(months);
  let current = 0;
  let idx = 0;
  for (let m = 1; m <= months; m++) {
    while (idx < sorted.length && sorted[idx].fromMonth <= m) {
      current = sorted[idx].value;
      idx++;
    }
    out[m - 1] = current;
  }
  return out;
}

export function validateTerms(terms: PaymentTerms, name: string): string[] {
  const sum = terms.onOrder + terms.onDelivery + terms.onAcceptance;
  if (Math.abs(sum - 100) > 0.01) {
    return [`${name} payment terms sum to ${sum.toFixed(1)}%, not 100%. Cash collection will be wrong.`];
  }
  return [];
}

/**
 * Resolve the hardware economics from the one input nobody has confirmed yet.
 *
 * When the supplier's Tk 550,000 turns out to be the CLIENT price rather than
 * our cost, there is no margin to discover: the cost is backed out of the
 * target margin and flagged as derived everywhere it is used.
 */
export function deriveHardwareEconomics(a: Assumptions): HardwareEconomics {
  const h = a.hardware;
  const costIsDerived = h.priceType === "sell";

  let landedCostPerUnit: number;
  let sellPricePerUnit: number;

  if (h.priceType === "cost") {
    landedCostPerUnit = h.unitPrice * (1 + h.importLogisticsPct / 100);
    const warranty = landedCostPerUnit * (h.warrantyReservePct / 100);
    sellPricePerUnit = priceFromCostAndMargin(
      landedCostPerUnit + warranty,
      h.targetGrossMarginPct,
    );
  } else {
    sellPricePerUnit = h.unitPrice;
    landedCostPerUnit = costFromPriceAndMargin(sellPricePerUnit, h.targetGrossMarginPct);
  }

  const warrantyReservePerUnit = landedCostPerUnit * (h.warrantyReservePct / 100);
  const accessoriesCost = h.ssdUpgradeCost + h.upsCost;
  const accessoriesSell = priceFromCostAndMargin(accessoriesCost, h.accessoriesGrossMarginPct);

  const bundleSell = sellPricePerUnit + accessoriesSell;
  const bundleCost = landedCostPerUnit + warrantyReservePerUnit + accessoriesCost;
  const grossProfitPerUnit = bundleSell - bundleCost;

  return {
    priceType: h.priceType,
    landedCostPerUnit,
    sellPricePerUnit,
    accessoriesCost,
    accessoriesSell,
    bundleSell,
    bundleCost,
    grossProfitPerUnit,
    grossMarginPct: bundleSell > 0 ? (grossProfitPerUnit / bundleSell) * 100 : 0,
    markupPct: bundleCost > 0 ? (grossProfitPerUnit / bundleCost) * 100 : 0,
    warrantyReservePerUnit,
    costIsDerived,
  };
}

export function project(a: Assumptions): Projection {
  const M = a.projectionMonths;
  const hw = deriveHardwareEconomics(a);
  const globalWarnings: string[] = [];

  globalWarnings.push(...validateTerms(a.hardware.clientPaymentTerms, "Hardware"));
  globalWarnings.push(...validateTerms(a.services.servicePaymentTerms, "Service"));
  if (hw.costIsDerived) {
    globalWarnings.push(
      "Tk " +
        a.hardware.unitPrice.toLocaleString("en-US") +
        " is being treated as the CLIENT selling price. Our cost is therefore derived from the target margin, not known. Confirm with the hardware partner before committing to any quotation.",
    );
  }
  const contributedCapital = a.partners.reduce((s, p) => s + p.cashContribution, 0);
  if (Math.abs(contributedCapital - a.totalInvestment) > 1) {
    globalWarnings.push(
      `Partner contributions total Tk ${contributedCapital.toLocaleString("en-US")} but total investment is set to Tk ${a.totalInvestment.toLocaleString("en-US")}.`,
    );
  }
  const ownership = a.partners.reduce((s, p) => s + p.ownershipPct, 0);
  if (Math.abs(ownership - 100) > 0.01) {
    globalWarnings.push(`Ownership percentages sum to ${ownership.toFixed(1)}%, not 100%.`);
  }

  // ---------------------------------------------------------------- pipeline
  const p = a.pipeline;
  const leads = stepSchedule(
    p.leadsPerMonth.map((s) => ({ fromMonth: s.fromMonth, value: s.leads })),
    M,
  );
  const r = (v: number) => v / 100;
  const leadToPilot =
    r(p.leadToQualifiedPct) *
    r(p.qualifiedToMeetingPct) *
    r(p.meetingToDemoPct) *
    r(p.demoToPilotProposalPct) *
    r(p.pilotProposalToPaidPilotPct);
  const pilotToContract = r(p.paidPilotToNegotiationPct) * r(p.negotiationToContractPct);

  const qualified = leads.map((v) => v * r(p.leadToQualifiedPct));
  const meetings = qualified.map((v) => v * r(p.qualifiedToMeetingPct));
  const demos = meetings.map((v) => v * r(p.meetingToDemoPct));
  const pilotProposals = demos.map((v) => v * r(p.demoToPilotProposalPct));

  const paidPilotsStarted = zeros(M);
  const negotiations = zeros(M);
  const contractsSigned = zeros(M);
  const projectsGoLive = zeros(M);

  for (let m = 1; m <= M; m++) {
    const sourceMonth = m - p.leadToPilotLagMonths;
    if (sourceMonth >= 1) {
      const pilots = leads[sourceMonth - 1] * leadToPilot;
      paidPilotsStarted[m - 1] = pilots;
      negotiations[m - 1] = pilots * r(p.paidPilotToNegotiationPct);
    }
  }
  for (let m = 1; m <= M; m++) {
    const src = m - p.pilotToProjectLagMonths;
    if (src >= 1) contractsSigned[m - 1] = paidPilotsStarted[src - 1] * pilotToContract;
    const gl = m - p.implementationMonths;
    if (gl >= 1) projectsGoLive[m - 1] = contractsSigned[gl - 1];
  }

  // ---------------------------------------------------------------- revenue
  const s = a.services;
  const revHardware = zeros(M);
  const revPilot = zeros(M);
  const revImplementation = zeros(M);
  const revConsulting = zeros(M);
  const revTraining = zeros(M);
  const revAmc = zeros(M);
  const revManaged = zeros(M);

  const cogsHardware = zeros(M);
  const warrantyReserve = zeros(M);
  const engineerDays = zeros(M);

  const cashFromCustomersGross = zeros(M);
  const cashToSuppliers = zeros(M);

  const activeAmc = zeros(M);
  const activeManaged = zeros(M);

  // Paid pilots: delivered inside the month they start.
  for (let m = 1; m <= M; m++) {
    const n = paidPilotsStarted[m - 1];
    if (n <= 0) continue;
    revPilot[m - 1] = s.pilotPrice * n;
    engineerDays[m - 1] += s.pilotEngineerDays * n;
    collect(cashFromCustomersGross, m, s.pilotPrice * n, s.servicePaymentTerms);
  }

  // Contracts: hardware delivered at signing, implementation spread, then go-live.
  const implMonths = Math.max(1, p.implementationMonths);
  for (let m = 1; m <= M; m++) {
    const n = contractsSigned[m - 1];
    if (n <= 0) continue;

    revHardware[m - 1] += hw.bundleSell * n;
    cogsHardware[m - 1] += (hw.landedCostPerUnit + hw.accessoriesCost) * n;
    warrantyReserve[m - 1] += hw.warrantyReservePerUnit * n;
    collect(cashFromCustomersGross, m, hw.bundleSell * n, a.hardware.clientPaymentTerms);
    // We pay the supplier ahead of the sale: this is the working-capital squeeze.
    addAtClamped(
      cashToSuppliers,
      m - a.hardware.inventoryLeadTimeMonths,
      (hw.landedCostPerUnit + hw.accessoriesCost) * n,
    );

    const perMonth = (s.implementationPrice * n) / implMonths;
    const daysPerMonth = (s.implementationEngineerDays * n) / implMonths;
    for (let k = 0; k < implMonths; k++) {
      addAt(revImplementation, m + k, perMonth);
      addAt(engineerDays, m + k, daysPerMonth);
    }
    collect(cashFromCustomersGross, m, s.implementationPrice * n, s.servicePaymentTerms);
  }

  // Go-live events: training, then recurring revenue from the following month.
  for (let m = 1; m <= M; m++) {
    const n = projectsGoLive[m - 1];
    if (n <= 0) continue;

    const trainings = n * r(s.trainingAttachRatePct);
    if (trainings > 0) {
      revTraining[m - 1] += s.trainingSessionPrice * trainings;
      engineerDays[m - 1] += 1 * trainings;
      addAt(cashFromCustomersGross, m, s.trainingSessionPrice * trainings);
    }

    // AMC: invoiced twelve months in advance, recognised one twelfth a month.
    const amc = n * r(s.amcAttachRatePct);
    if (amc > 0) {
      const start = m + 1;
      addAt(cashFromCustomersGross, start, s.amcAnnualPrice * amc); // the ONLY cash entry
      for (let k = 0; k < 12; k++) {
        addAt(revAmc, start + k, (s.amcAnnualPrice / 12) * amc); // the ONLY revenue entries
        addAt(activeAmc, start + k, amc);
        addAt(engineerDays, start + k, s.amcEngineerDaysPerMonth * amc);
      }
      // Renewal at month 13 of the contract, assumed to renew at the same rate.
      const renew = start + 12;
      if (renew <= M) {
        addAt(cashFromCustomersGross, renew, s.amcAnnualPrice * amc);
        for (let k = 0; k < 12; k++) {
          addAt(revAmc, renew + k, (s.amcAnnualPrice / 12) * amc);
          addAt(activeAmc, renew + k, amc);
          addAt(engineerDays, renew + k, s.amcEngineerDaysPerMonth * amc);
        }
      }
    }

    // Managed service: billed monthly, recognised monthly, runs to the horizon.
    const managed = n * r(s.managedAttachRatePct);
    if (managed > 0) {
      for (let k = m + 1; k <= M; k++) {
        addAt(revManaged, k, s.managedMonthlyPrice * managed);
        addAt(cashFromCustomersGross, k, s.managedMonthlyPrice * managed);
        addAt(activeManaged, k, managed);
        addAt(engineerDays, k, s.managedEngineerDaysPerMonth * managed);
      }
    }
  }

  // Standalone consulting.
  for (let m = s.consultingStartMonth; m <= M; m++) {
    const amount = s.consultingDayRate * s.consultingBillableDaysPerMonth;
    revConsulting[m - 1] += amount;
    engineerDays[m - 1] += s.consultingBillableDaysPerMonth;
    collect(cashFromCustomersGross, m, amount, s.servicePaymentTerms);
  }

  // ------------------------------------------------------------------ opex
  const o = a.opex;
  // Salaries are split by what the person is for. An engineer who delivers
  // client work is a cost of sale; a salesperson is an operating expense.
  // Keeping them apart is what makes the gross margin mean anything, and it
  // is why `internalEngineerDayCost` below covers only the non-salary cost of
  // a delivery day (site travel, consumables, tooling) -- charging salary
  // there as well would count the same engineer twice.
  const payrollDelivery = zeros(M);
  const payrollOpex = zeros(M);
  const billableHeads = zeros(M);
  for (const hire of o.hires) {
    for (let m = Math.max(1, hire.startMonth); m <= M; m++) {
      if (hire.billable) {
        payrollDelivery[m - 1] += hire.monthlySalary;
        billableHeads[m - 1] += 1;
      } else {
        payrollOpex[m - 1] += hire.monthlySalary;
      }
    }
  }
  const overhead = stepSchedule(
    o.overhead.map((x) => ({ fromMonth: x.fromMonth, value: x.amount })),
    M,
  );

  // ------------------------------------------------------------------ capex
  const capex = zeros(M);
  const depreciation = zeros(M);
  const depMonths = Math.max(1, a.hardware.demoUnitDepreciationMonths);
  const demoAssetCost = hw.landedCostPerUnit + hw.accessoriesCost;
  if (a.hardware.demoUnitPurchased) {
    addAt(capex, a.hardware.demoUnitMonth, demoAssetCost);
    for (let k = 0; k < depMonths; k++) {
      addAt(depreciation, a.hardware.demoUnitMonth + k, demoAssetCost / depMonths);
    }
    if (a.hardware.secondDemoUnitMonth) {
      addAt(capex, a.hardware.secondDemoUnitMonth, demoAssetCost);
      for (let k = 0; k < depMonths; k++) {
        addAt(depreciation, a.hardware.secondDemoUnitMonth + k, demoAssetCost / depMonths);
      }
    }
  }

  // ------------------------------------------------------------- assemble
  const rows: MonthRow[] = [];
  let cash = 0;
  let cumulativeOperatingCash = 0;
  let cumulativeProjects = 0;
  let taxableCarryForward = 0;
  let withholdingCredit = 0;
  let inventoryValue = 0;
  let accruedTax = 0;

  for (let m = 1; m <= M; m++) {
    const i = m - 1;
    const absMonth = a.startMonth - 1 + i;
    const year = a.startYear + Math.floor(absMonth / 12);
    const monthOfYear = absMonth % 12;
    const projectionYear = Math.floor(i / 12) + 1;

    const warnings: string[] = [];

    const revenueTotal =
      revHardware[i] + revPilot[i] + revImplementation[i] + revConsulting[i] +
      revTraining[i] + revAmc[i] + revManaged[i];

    const capacity = billableHeads[i] * s.billableDaysPerEngineerMonth;
    const overflow = Math.max(0, engineerDays[i] - capacity);
    const subcontractCost = overflow * s.subcontractDayRate;
    const inHouseDaysUsed = Math.min(engineerDays[i], capacity);
    const directServiceCost = inHouseDaysUsed * s.internalEngineerDayCost;

    const costOfSalesTotal =
      cogsHardware[i] + warrantyReserve[i] + payrollDelivery[i] + directServiceCost + subcontractCost;
    const grossProfit = revenueTotal - costOfSalesTotal;

    const marketing = o.marketingMonthly;
    const travel = o.travelMonthly;
    const foundersDraw = m >= o.foundersDrawStartMonth ? o.foundersDrawMonthly : 0;
    const setupCost = m === 1 ? o.setupCostOneOff : 0;
    const opexTotal = payrollOpex[i] + overhead[i] + marketing + travel + foundersDraw + setupCost;

    const ebitda = grossProfit - opexTotal;
    const ebit = ebitda - depreciation[i];

    // Corporate tax with loss carry-forward. Early losses shelter later
    // profits, which is why tax does not appear the moment EBIT turns
    // positive. `taxableCarryForward` holds unused losses as a positive number.
    let taxableProfit = 0;
    if (ebit > 0) {
      const lossUsed = Math.min(ebit, taxableCarryForward);
      taxableCarryForward -= lossUsed;
      taxableProfit = ebit - lossUsed;
    } else {
      taxableCarryForward += -ebit;
    }
    const taxExpense = taxableProfit * (a.tax.corporateTaxRatePct / 100);
    accruedTax += taxExpense;
    const netProfit = ebit - taxExpense;

    // --- cash ---
    const serviceAndRecurringCash =
      cashFromCustomersGross[i];
    const withheld = serviceAndRecurringCash * (a.tax.withholdingTaxPct / 100);
    withholdingCredit += withheld;
    const cashFromCustomers = serviceAndRecurringCash - withheld;

    let cashTaxPaid = 0;
    if (m % a.tax.taxSettlementEveryMonths === 0 && accruedTax > 0) {
      const offset = Math.min(accruedTax, withholdingCredit);
      cashTaxPaid = accruedTax - offset;
      withholdingCredit -= offset;
      accruedTax = 0;
    }

    const cashOpex = opexTotal + payrollDelivery[i] + directServiceCost + subcontractCost;
    const cashFinancing = m === 1 ? a.totalInvestment : 0;
    const openingCash = cash;
    const netCashFlow =
      cashFromCustomers - cashToSuppliers[i] - cashOpex - cashTaxPaid - capex[i] + cashFinancing;
    cash = openingCash + netCashFlow;
    cumulativeOperatingCash += netCashFlow - cashFinancing;

    // Stock bought but not yet sold. Cash has left; cost of sales has not hit.
    inventoryValue = Math.max(0, inventoryValue + cashToSuppliers[i] - cogsHardware[i]);

    cumulativeProjects += contractsSigned[i];

    if (cash < 0) {
      warnings.push(
        `Cash balance is negative (Tk ${Math.round(cash).toLocaleString("en-US")}). The business cannot pay its bills this month without more capital.`,
      );
    } else if (cash < opexTotal) {
      warnings.push("Less than one month of operating cost in the bank.");
    }
    if (capacity > 0 && engineerDays[i] > capacity) {
      warnings.push(
        `Delivery demand is ${engineerDays[i].toFixed(1)} engineer-days against ${capacity} available. ${overflow.toFixed(1)} days are subcontracted.`,
      );
    }
    if (capacity === 0 && engineerDays[i] > 0) {
      warnings.push("Work is scheduled but nobody is hired to deliver it; all of it is subcontracted.");
    }
    if (hw.costIsDerived && revHardware[i] > 0) {
      warnings.push("Hardware cost is derived, not confirmed. This month's hardware margin is an assumption.");
    }

    rows.push({
      month: m,
      label: `${MONTH_NAMES[monthOfYear]} ${year}`,
      year: projectionYear,
      quarter: `Y${projectionYear} ${QUARTERS[Math.floor((i % 12) / 3)]}`,
      leads: leads[i],
      qualified: qualified[i],
      meetings: meetings[i],
      demos: demos[i],
      pilotProposals: pilotProposals[i],
      paidPilotsStarted: paidPilotsStarted[i],
      negotiations: negotiations[i],
      contractsSigned: contractsSigned[i],
      projectsGoLive: projectsGoLive[i],
      cumulativeProjects,
      activeAmc: activeAmc[i],
      activeManaged: activeManaged[i],
      revHardware: revHardware[i],
      revPilot: revPilot[i],
      revImplementation: revImplementation[i],
      revConsulting: revConsulting[i],
      revTraining: revTraining[i],
      revAmc: revAmc[i],
      revManaged: revManaged[i],
      revenueTotal,
      cogsHardware: cogsHardware[i],
      warrantyReserve: warrantyReserve[i],
      directServiceCost,
      subcontractCost,
      costOfSalesTotal,
      grossProfit,
      grossMarginPct: revenueTotal > 0 ? (grossProfit / revenueTotal) * 100 : 0,
      payroll: payrollDelivery[i] + payrollOpex[i],
      payrollDelivery: payrollDelivery[i],
      payrollOpex: payrollOpex[i],
      overhead: overhead[i],
      marketing,
      travel,
      foundersDraw,
      setupCost,
      opexTotal,
      ebitda,
      depreciation: depreciation[i],
      ebit,
      taxExpense,
      netProfit,
      netMarginPct: revenueTotal > 0 ? (netProfit / revenueTotal) * 100 : 0,
      engineerDaysRequired: engineerDays[i],
      engineerDaysAvailable: capacity,
      capacityUtilisationPct: capacity > 0 ? (engineerDays[i] / capacity) * 100 : 0,
      cashFromCustomers,
      withholdingTaxDeducted: withheld,
      cashToSuppliers: cashToSuppliers[i],
      cashOpex,
      cashTaxPaid,
      cashCapex: capex[i],
      cashFinancing,
      openingCash,
      netCashFlow,
      closingCash: cash,
      cumulativeOperatingCash,
      inventoryValue,
      warnings,
    });
  }

  return { assumptions: a, rows, summary: summarise(a, rows, globalWarnings), hardwareEconomics: hw };
}

function sumYear(rows: MonthRow[], year: number, pick: (r: MonthRow) => number): number {
  return rows.filter((r) => r.year === year).reduce((s, r) => s + pick(r), 0);
}

export function summarise(
  a: Assumptions,
  rows: MonthRow[],
  globalWarnings: string[],
): ProjectionSummary {
  const years = Math.ceil(a.projectionMonths / 12);
  const yearList = Array.from({ length: years }, (_, k) => k + 1);

  const revenueTotal = rows.reduce((s, r) => s + r.revenueTotal, 0);
  const grossProfitTotal = rows.reduce((s, r) => s + r.grossProfit, 0);
  const ebitdaTotal = rows.reduce((s, r) => s + r.ebitda, 0);
  const netProfitTotal = rows.reduce((s, r) => s + r.netProfit, 0);

  const operatingBreakEvenMonth = rows.find((r) => r.ebitda > 0)?.month ?? null;

  let cumulativeProfit = 0;
  let cumulativeProfitBreakEvenMonth: number | null = null;
  for (const r of rows) {
    cumulativeProfit += r.netProfit;
    if (cumulativeProfit > 0 && cumulativeProfitBreakEvenMonth === null) {
      cumulativeProfitBreakEvenMonth = r.month;
    }
  }

  // Investment payback: the month the business has generated enough cash,
  // on its own, to hand the partners their Tk 1,000,000 back.
  const investmentPaybackMonth =
    rows.find((r) => r.cumulativeOperatingCash >= a.totalInvestment)?.month ?? null;

  let lowestCash = Number.POSITIVE_INFINITY;
  let lowestCashMonth = 0;
  for (const r of rows) {
    if (r.closingCash < lowestCash) {
      lowestCash = r.closingCash;
      lowestCashMonth = r.month;
    }
  }
  if (!Number.isFinite(lowestCash)) lowestCash = 0;

  const warnings = [...globalWarnings];
  const additionalFundingRequired = lowestCash < 0 ? Math.abs(lowestCash) : 0;
  if (additionalFundingRequired > 0) {
    warnings.push(
      `This plan runs out of money in month ${lowestCashMonth}. It needs a further Tk ${Math.round(additionalFundingRequired).toLocaleString("en-US")} on top of the Tk ${a.totalInvestment.toLocaleString("en-US")}, or the cost base has to come down.`,
    );
  }

  const monthlyBurnAtStart =
    rows.slice(0, 3).reduce((s, r) => s + r.opexTotal, 0) / Math.min(3, rows.length || 1);

  const last = rows[rows.length - 1];
  const recurringAtEnd = last ? last.revAmc + last.revManaged : 0;
  const customersAtEnd = last ? Math.max(last.cumulativeProjects, 1) : 1;

  return {
    scenarioId: a.scenarioId,
    scenarioLabel: a.scenarioLabel,
    revenueByYear: yearList.map((y) => sumYear(rows, y, (r) => r.revenueTotal)),
    grossProfitByYear: yearList.map((y) => sumYear(rows, y, (r) => r.grossProfit)),
    ebitdaByYear: yearList.map((y) => sumYear(rows, y, (r) => r.ebitda)),
    netProfitByYear: yearList.map((y) => sumYear(rows, y, (r) => r.netProfit)),
    revenueTotal,
    grossProfitTotal,
    grossMarginPct: revenueTotal > 0 ? (grossProfitTotal / revenueTotal) * 100 : 0,
    ebitdaTotal,
    netProfitTotal,
    operatingBreakEvenMonth,
    cumulativeProfitBreakEvenMonth,
    investmentPaybackMonth,
    roiPct: a.totalInvestment > 0 ? (netProfitTotal / a.totalInvestment) * 100 : 0,
    lowestCash,
    lowestCashMonth,
    additionalFundingRequired,
    closingCash: last ? last.closingCash : 0,
    monthsOfRunwayAtStart: monthlyBurnAtStart > 0 ? a.totalInvestment / monthlyBurnAtStart : 0,
    projectsWon: rows.reduce((s, r) => s + r.contractsSigned, 0),
    amcAtEnd: last ? last.activeAmc : 0,
    arpaAtEnd: recurringAtEnd / customersAtEnd,
    warnings,
  };
}
