import { describe, expect, it } from "vitest";
import { deriveHardwareEconomics, project } from "@/lib/finance/engine";
import { defaultAssumptions, SCENARIO_IDS } from "@/lib/assumptions";
import type { Assumptions } from "@/lib/types";

/**
 * A deliberately trivial world: exactly one lead, every conversion at 100%,
 * everything else switched off. One deal flows through the whole machine, so
 * each accounting rule can be checked against an exact expected number rather
 * than against a trend.
 */
function singleDeal(overrides: Partial<Assumptions> = {}): Assumptions {
  const a = defaultAssumptions("base");
  a.projectionMonths = 36;
  a.pipeline = {
    leadsPerMonth: [
      { fromMonth: 1, leads: 1 },
      { fromMonth: 2, leads: 0 },
    ],
    leadToQualifiedPct: 100,
    qualifiedToMeetingPct: 100,
    meetingToDemoPct: 100,
    demoToPilotProposalPct: 100,
    pilotProposalToPaidPilotPct: 100,
    paidPilotToNegotiationPct: 100,
    negotiationToContractPct: 100,
    leadToPilotLagMonths: 0,
    pilotToProjectLagMonths: 1,
    implementationMonths: 1,
  };
  a.services.consultingBillableDaysPerMonth = 0;
  a.services.trainingAttachRatePct = 0;
  a.services.managedAttachRatePct = 0;
  a.services.amcAttachRatePct = 100;
  a.opex.hires = [];
  a.opex.overhead = [{ fromMonth: 1, amount: 0 }];
  a.opex.marketingMonthly = 0;
  a.opex.travelMonthly = 0;
  a.opex.foundersDrawMonthly = 0;
  a.opex.foundersDrawStartMonth = 999;
  return Object.assign(a, overrides);
}

describe("revenue is not profit", () => {
  it("keeps revenue, gross profit, EBITDA and net profit strictly distinct", () => {
    const p = project(defaultAssumptions("base"));
    const r = p.rows.find((x) => x.revenueTotal > 0)!;
    expect(r.revenueTotal).toBeGreaterThan(r.grossProfit);
    expect(r.grossProfit).toBeGreaterThanOrEqual(r.ebitda);
    expect(r.ebitda).toBeGreaterThanOrEqual(r.ebit);
    expect(r.ebit).toBeGreaterThanOrEqual(r.netProfit);
  });

  it("adds up every revenue line into revenueTotal", () => {
    const p = project(defaultAssumptions("optimistic"));
    for (const r of p.rows) {
      const parts =
        r.revHardware + r.revPilot + r.revImplementation + r.revConsulting +
        r.revTraining + r.revAmc + r.revManaged;
      expect(r.revenueTotal).toBeCloseTo(parts, 6);
    }
  });

  it("derives gross profit as revenue minus cost of sales, every month", () => {
    const p = project(defaultAssumptions("base"));
    for (const r of p.rows) {
      expect(r.grossProfit).toBeCloseTo(r.revenueTotal - r.costOfSalesTotal, 6);
      expect(r.ebitda).toBeCloseTo(r.grossProfit - r.opexTotal, 6);
      expect(r.ebit).toBeCloseTo(r.ebitda - r.depreciation, 6);
      expect(r.netProfit).toBeCloseTo(r.ebit - r.taxExpense, 6);
    }
  });
});

describe("recurring support revenue is never double counted", () => {
  const p = project(singleDeal());

  it("invoices the AMC once a year but recognises it monthly", () => {
    // Contract signs in month 2, go-live month 3, AMC starts month 4.
    const amcMonths = p.rows.filter((r) => r.revAmc > 0).map((r) => r.month);
    expect(amcMonths[0]).toBe(4);

    const annual = p.assumptions.services.amcAnnualPrice;
    for (let m = 4; m <= 15; m++) {
      expect(p.rows[m - 1].revAmc).toBeCloseTo(annual / 12, 6);
    }
  });

  it("recognises exactly one year of AMC revenue per invoiced year", () => {
    const annual = p.assumptions.services.amcAnnualPrice;
    const firstYear = p.rows.slice(3, 15).reduce((s, r) => s + r.revAmc, 0);
    expect(firstYear).toBeCloseTo(annual, 4);
  });

  it("never lets a single month's AMC revenue equal the annual price", () => {
    const annual = p.assumptions.services.amcAnnualPrice;
    for (const r of p.rows) expect(r.revAmc).toBeLessThan(annual);
  });
});

describe("the partners' capital is financing, not income", () => {
  const p = project(defaultAssumptions("base"));

  it("puts the Tk 1,000,000 in the financing line only", () => {
    expect(p.rows[0].cashFinancing).toBe(1_000_000);
    expect(p.rows.reduce((s, r) => s + r.cashFinancing, 0)).toBe(1_000_000);
  });

  it("does not count it as revenue in month 1", () => {
    expect(p.rows[0].revenueTotal).toBe(0);
  });

  it("excludes it from cumulative operating cash", () => {
    // Month 1 burns money; operating cash must therefore be negative even
    // though the bank balance is healthy.
    expect(p.rows[0].closingCash).toBeGreaterThan(0);
    expect(p.rows[0].cumulativeOperatingCash).toBeLessThan(0);
  });
});

describe("hardware inventory and the demo unit", () => {
  it("pays the supplier before the sale is recognised", () => {
    const a = singleDeal();
    a.hardware.inventoryLeadTimeMonths = 1;
    const p = project(a);
    const supplierMonth = p.rows.find((r) => r.cashToSuppliers > 0)!.month;
    const cogsMonth = p.rows.find((r) => r.cogsHardware > 0)!.month;
    expect(supplierMonth).toBe(cogsMonth - 1);
  });

  it("treats the demo unit as capex and depreciation, never as cost of sales", () => {
    const a = singleDeal();
    a.hardware.demoUnitPurchased = true;
    a.hardware.demoUnitMonth = 1;
    const p = project(a);
    expect(p.rows[0].cashCapex).toBeGreaterThan(0);
    expect(p.rows[0].cogsHardware).toBe(0);
    expect(p.rows[0].depreciation).toBeGreaterThan(0);

    const totalDep = p.rows.reduce((s, r) => s + r.depreciation, 0);
    const assetCost =
      p.hardwareEconomics.landedCostPerUnit + p.hardwareEconomics.accessoriesCost;
    expect(totalDep).toBeCloseTo(assetCost, 2);
  });

  it("frees up the capital when the demo unit is taken on consignment", () => {
    const bought = project(singleDeal());
    const a = singleDeal();
    a.hardware.demoUnitPurchased = false;
    const consigned = project(a);
    expect(consigned.rows[0].closingCash).toBeGreaterThan(bought.rows[0].closingCash);
    expect(consigned.summary.lowestCash).toBeGreaterThan(bought.summary.lowestCash);
  });

  it("carries inventory on the books between purchase and sale", () => {
    const a = singleDeal();
    a.hardware.inventoryLeadTimeMonths = 2;
    const p = project(a);
    const purchase = p.rows.find((r) => r.cashToSuppliers > 0)!;
    expect(purchase.inventoryValue).toBeGreaterThan(0);
    const afterSale = p.rows.find((r) => r.cogsHardware > 0)!;
    expect(afterSale.inventoryValue).toBeCloseTo(0, 2);
  });
});

describe("cash flow is internally consistent", () => {
  const p = project(defaultAssumptions("base"));

  it("chains opening and closing balances across every month", () => {
    for (let i = 0; i < p.rows.length; i++) {
      const r = p.rows[i];
      expect(r.closingCash).toBeCloseTo(r.openingCash + r.netCashFlow, 4);
      if (i > 0) expect(r.openingCash).toBeCloseTo(p.rows[i - 1].closingCash, 4);
    }
    expect(p.rows[0].openingCash).toBe(0);
  });

  it("builds net cash flow from its declared components", () => {
    for (const r of p.rows) {
      const expected =
        r.cashFromCustomers - r.cashToSuppliers - r.cashOpex - r.cashTaxPaid -
        r.cashCapex + r.cashFinancing;
      expect(r.netCashFlow).toBeCloseTo(expected, 4);
    }
  });

  it("deducts withholding tax from customer receipts", () => {
    const withTds = project(defaultAssumptions("base"));
    const a = defaultAssumptions("base");
    a.tax.withholdingTaxPct = 0;
    const noTds = project(a);
    const m = 12;
    expect(noTds.rows[m].cashFromCustomers).toBeGreaterThan(withTds.rows[m].cashFromCustomers);
  });
});

describe("negative cash raises a warning rather than hiding", () => {
  it("flags the month and quantifies the shortfall", () => {
    const a = defaultAssumptions("base");
    a.totalInvestment = 50_000;
    a.partners = a.partners.map((x) => ({ ...x, cashContribution: 25_000 }));
    a.opex.overhead = [{ fromMonth: 1, amount: 400_000 }];
    const p = project(a);
    expect(p.summary.lowestCash).toBeLessThan(0);
    expect(p.summary.additionalFundingRequired).toBeGreaterThan(0);
    expect(p.summary.warnings.map((w) => w.code)).toContain("fundingShortfall");
    const flagged = p.rows.filter((r) => r.warnings.some((w) => w.code === "cashNegative"));
    expect(flagged.length).toBeGreaterThan(0);
  });

  it("reports no extra funding needed when the plan stays solvent", () => {
    const a = defaultAssumptions("base");
    a.hardware.demoUnitPurchased = false;
    const p = project(a);
    if (p.summary.lowestCash >= 0) {
      expect(p.summary.additionalFundingRequired).toBe(0);
    }
  });
});

describe("operating break-even and investment payback are different events", () => {
  const p = project(defaultAssumptions("optimistic"));

  it("reaches operating break-even no later than investment payback", () => {
    const op = p.summary.operatingBreakEvenMonth;
    const pay = p.summary.investmentPaybackMonth;
    expect(op).not.toBeNull();
    if (pay !== null && op !== null) expect(op).toBeLessThanOrEqual(pay);
  });

  it("defines payback as the capital being returned in cash, not as a profitable month", () => {
    const pay = p.summary.investmentPaybackMonth;
    if (pay !== null) {
      expect(p.rows[pay - 1].cumulativeOperatingCash).toBeGreaterThanOrEqual(
        p.assumptions.totalInvestment,
      );
      if (pay > 1) {
        expect(p.rows[pay - 2].cumulativeOperatingCash).toBeLessThan(
          p.assumptions.totalInvestment,
        );
      }
    }
  });

  it("computes ROI against the capital invested, not against revenue", () => {
    expect(p.summary.roiPct).toBeCloseTo(
      (p.summary.netProfitTotal / p.assumptions.totalInvestment) * 100,
      6,
    );
  });
});

describe("the unconfirmed Tk 550,000", () => {
  it("derives our cost and warns loudly when the figure is the client price", () => {
    const a = defaultAssumptions("base");
    a.hardware.priceType = "sell";
    const p = project(a);
    expect(p.hardwareEconomics.costIsDerived).toBe(true);
    expect(p.hardwareEconomics.sellPricePerUnit).toBe(550_000);
    expect(p.hardwareEconomics.landedCostPerUnit).toBeLessThan(550_000);
    expect(p.summary.warnings.map((w) => w.code)).toContain("derivedHardwareCostGlobal");
  });

  it("treats it as our landed cost and prices above it when the figure is a cost", () => {
    const p = project(defaultAssumptions("base"));
    expect(p.hardwareEconomics.costIsDerived).toBe(false);
    expect(p.hardwareEconomics.landedCostPerUnit).toBe(550_000);
    expect(p.hardwareEconomics.sellPricePerUnit).toBeGreaterThan(550_000);
  });

  it("produces materially different economics between the two readings", () => {
    const asCost = project(defaultAssumptions("base"));
    const a = defaultAssumptions("base");
    a.hardware.priceType = "sell";
    const asSell = project(a);
    expect(asSell.summary.revenueTotal).toBeLessThan(asCost.summary.revenueTotal);
  });

  it("applies import and logistics on top of an ex-works cost", () => {
    const a = defaultAssumptions("base");
    a.hardware.importLogisticsPct = 20;
    const e = deriveHardwareEconomics(a);
    expect(e.landedCostPerUnit).toBeCloseTo(660_000, 6);
  });
});

describe("taxes", () => {
  it("shelters early profit with carried-forward losses", () => {
    const p = project(defaultAssumptions("base"));
    const firstProfit = p.rows.find((r) => r.ebit > 0);
    expect(firstProfit).toBeDefined();
    // The first profitable month cannot be taxed while losses remain unused.
    expect(firstProfit!.taxExpense).toBe(0);
  });

  it("charges no tax at all when the rate is zero", () => {
    const a = defaultAssumptions("optimistic");
    a.tax.corporateTaxRatePct = 0;
    const p = project(a);
    expect(p.rows.reduce((s, r) => s + r.taxExpense, 0)).toBe(0);
  });

  it("raises net profit when the tax rate falls", () => {
    const high = defaultAssumptions("optimistic");
    high.tax.corporateTaxRatePct = 40;
    const low = defaultAssumptions("optimistic");
    low.tax.corporateTaxRatePct = 10;
    expect(project(low).summary.netProfitTotal).toBeGreaterThan(
      project(high).summary.netProfitTotal,
    );
  });
});

describe("capacity", () => {
  it("subcontracts the work it cannot staff and charges for it", () => {
    const a = defaultAssumptions("optimistic");
    a.opex.hires = a.opex.hires.filter((h) => !h.billable);
    const p = project(a);
    const busy = p.rows.find((r) => r.engineerDaysRequired > 0)!;
    expect(busy.engineerDaysAvailable).toBe(0);
    expect(busy.subcontractCost).toBeGreaterThan(0);
    expect(busy.warnings.map((w) => w.code)).toContain("noDeliveryStaff");
  });

  it("stops subcontracting once there is capacity", () => {
    const a = defaultAssumptions("conservative");
    a.opex.hires = [
      { role: "Bench", monthlySalary: 90_000, startMonth: 1, billable: true },
      { role: "Bench 2", monthlySalary: 90_000, startMonth: 1, billable: true },
      { role: "Bench 3", monthlySalary: 90_000, startMonth: 1, billable: true },
    ];
    const p = project(a);
    const early = p.rows.slice(0, 12);
    expect(early.every((r) => r.subcontractCost === 0)).toBe(true);
  });
});

describe("extreme and degenerate inputs", () => {
  it("survives a world with no customers at all", () => {
    const a = defaultAssumptions("base");
    a.pipeline.leadsPerMonth = [{ fromMonth: 1, leads: 0 }];
    a.services.consultingBillableDaysPerMonth = 0;
    const p = project(a);
    expect(p.summary.revenueTotal).toBe(0);
    expect(p.summary.netProfitTotal).toBeLessThan(0);
    expect(p.summary.operatingBreakEvenMonth).toBeNull();
    expect(p.summary.investmentPaybackMonth).toBeNull();
    expect(p.rows.every((r) => Number.isFinite(r.closingCash))).toBe(true);
  });

  it("survives a one-month projection", () => {
    const a = defaultAssumptions("base");
    a.projectionMonths = 1;
    const p = project(a);
    expect(p.rows).toHaveLength(1);
    expect(p.summary.revenueByYear).toHaveLength(1);
  });

  it("survives an absurd lead volume without producing NaN", () => {
    const a = defaultAssumptions("optimistic");
    a.pipeline.leadsPerMonth = [{ fromMonth: 1, leads: 100_000 }];
    const p = project(a);
    for (const r of p.rows) {
      for (const v of Object.values(r)) {
        if (typeof v === "number") expect(Number.isFinite(v)).toBe(true);
      }
    }
  });

  it("flags payment terms that do not sum to 100%", () => {
    const a = defaultAssumptions("base");
    a.services.servicePaymentTerms = { onOrder: 50, onDelivery: 30, onAcceptance: 5 };
    const p = project(a);
    expect(p.summary.warnings.map((w) => w.code)).toContain("paymentTermsSum");
  });

  it("flags partner contributions that do not match the stated investment", () => {
    const a = defaultAssumptions("base");
    a.partners[0].cashContribution = 100_000;
    const p = project(a);
    expect(p.summary.warnings.map((w) => w.code)).toContain("partnerCapitalMismatch");
  });

  it("flags ownership that does not sum to 100%", () => {
    const a = defaultAssumptions("base");
    a.partners[0].ownershipPct = 40;
    const p = project(a);
    expect(p.summary.warnings.map((w) => w.code)).toContain("ownershipSum");
  });
});

describe("all three shipped scenarios are coherent", () => {
  for (const id of SCENARIO_IDS) {
    it(`${id} produces 36 clean months`, () => {
      const p = project(defaultAssumptions(id));
      expect(p.rows).toHaveLength(36);
      expect(p.summary.revenueByYear).toHaveLength(3);
      expect(p.summary.revenueTotal).toBeGreaterThan(0);
      for (const r of p.rows) {
        expect(Number.isFinite(r.revenueTotal)).toBe(true);
        expect(Number.isFinite(r.closingCash)).toBe(true);
        expect(r.revenueTotal).toBeGreaterThanOrEqual(0);
      }
    });
  }

  it("ranks the scenarios in the order their names promise", () => {
    const c = project(defaultAssumptions("conservative")).summary.revenueTotal;
    const b = project(defaultAssumptions("base")).summary.revenueTotal;
    const o = project(defaultAssumptions("optimistic")).summary.revenueTotal;
    expect(c).toBeLessThan(b);
    expect(b).toBeLessThan(o);
  });
});
