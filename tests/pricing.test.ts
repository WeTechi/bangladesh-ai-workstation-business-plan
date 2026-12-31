import { describe, expect, it } from "vitest";
import {
  PricingError,
  calculateQuote,
  costFromPriceAndMargin,
  grossMarginPct,
  marginToMarkup,
  markupToMargin,
  priceFromCostAndMargin,
  priceFromCostAndMarkup,
} from "@/lib/finance/pricing";

describe("margin and markup are not the same thing", () => {
  it("converts a 20% margin into a 25% markup", () => {
    expect(marginToMarkup(20)).toBeCloseTo(25, 10);
  });

  it("converts a 25% markup back into a 20% margin", () => {
    expect(markupToMargin(25)).toBeCloseTo(20, 10);
  });

  it("round-trips margin -> markup -> margin for a spread of values", () => {
    for (const m of [1, 5, 12.5, 18, 25, 40, 60, 85, 99]) {
      expect(markupToMargin(marginToMarkup(m))).toBeCloseTo(m, 8);
    }
  });

  it("prices Tk 550,000 differently under markup and margin", () => {
    // This is the error that quietly eats a hardware business.
    expect(priceFromCostAndMarkup(550_000, 25)).toBeCloseTo(687_500, 6);
    expect(priceFromCostAndMargin(550_000, 25)).toBeCloseTo(733_333.3333, 3);
  });

  it("satisfies the definition of gross margin", () => {
    const price = priceFromCostAndMargin(550_000, 18);
    expect(grossMarginPct(price, 550_000)).toBeCloseTo(18, 10);
  });

  it("inverts price and margin back to cost", () => {
    const price = priceFromCostAndMargin(432_100, 22);
    expect(costFromPriceAndMargin(price, 22)).toBeCloseTo(432_100, 6);
  });
});

describe("input validation", () => {
  it("refuses a 100% gross margin, which implies zero cost", () => {
    expect(() => priceFromCostAndMargin(100, 100)).toThrow(PricingError);
    expect(() => priceFromCostAndMargin(100, 140)).toThrow(PricingError);
  });

  it("refuses negative costs and negative percentages", () => {
    expect(() => priceFromCostAndMargin(-1, 10)).toThrow(PricingError);
    expect(() => priceFromCostAndMargin(100, -10)).toThrow(PricingError);
  });

  it("refuses NaN and Infinity", () => {
    expect(() => priceFromCostAndMargin(Number.NaN, 10)).toThrow(PricingError);
    expect(() => priceFromCostAndMargin(100, Number.POSITIVE_INFINITY)).toThrow(PricingError);
  });

  it("handles a zero cost without dividing by zero", () => {
    expect(priceFromCostAndMargin(0, 30)).toBe(0);
    expect(grossMarginPct(0, 0)).toBe(0);
  });
});

const QUOTE = {
  hardwarePurchaseCost: 550_000,
  importLogisticsPct: 0,
  warrantyReservePct: 6,
  hardwareMarginPct: 18,
  accessoriesCost: 50_000,
  accessoriesMarginPct: 25,
  installationCost: 60_000,
  developmentCost: 120_000,
  integrationCost: 45_000,
  supportCost: 40_000,
  serviceMarginPct: 55,
  vatPct: 15,
  units: 1,
};

describe("solution quotation", () => {
  it("builds a quote whose parts add up to the whole", () => {
    const q = calculateQuote(QUOTE);
    expect(q.subtotalExVat).toBeCloseTo(q.hardwareLineTotal + q.implementationPrice, 6);
    expect(q.totalCustomerQuotation).toBeCloseTo(q.subtotalExVat + q.vatAmount, 6);
    expect(q.projectGrossProfit).toBeCloseTo(q.subtotalExVat - q.totalCost, 6);
    expect(q.projectGrossProfit).toBeCloseTo(q.hardwareGrossProfit + q.serviceGrossProfit, 6);
  });

  it("treats the warranty reserve as a cost, not as profit", () => {
    // Isolate the workstation line: the accessories carry a different margin,
    // so a blended figure legitimately moves when the mix shifts.
    const bare = { ...QUOTE, accessoriesCost: 0, accessoriesMarginPct: 18 };
    const withReserve = calculateQuote(bare);
    const without = calculateQuote({ ...bare, warrantyReservePct: 0 });

    // The reserve raises the price the client pays...
    expect(withReserve.recommendedHardwarePricePerUnit).toBeGreaterThan(
      without.recommendedHardwarePricePerUnit,
    );
    // ...but it does NOT raise what we keep: the margin is unchanged, because
    // the reserve is money set aside for an RMA, not earnings.
    expect(withReserve.hardwareGrossMarginPct).toBeCloseTo(18, 6);
    expect(without.hardwareGrossMarginPct).toBeCloseTo(18, 6);
    expect(withReserve.warrantyReservePerUnit).toBeCloseTo(550_000 * 0.06, 6);
  });

  it("hits the requested hardware gross margin exactly", () => {
    const q = calculateQuote({ ...QUOTE, accessoriesCost: 0, accessoriesMarginPct: 18 });
    expect(q.hardwareGrossMarginPct).toBeCloseTo(18, 6);
  });

  it("warns when the deal is mostly hardware", () => {
    const q = calculateQuote({
      ...QUOTE,
      installationCost: 1,
      developmentCost: 1,
      integrationCost: 1,
      supportCost: 1,
    });
    expect(q.warnings.join(" ")).toMatch(/price-check the box online/);
  });

  it("warns when the hardware margin is too thin to carry stock", () => {
    const q = calculateQuote({ ...QUOTE, hardwareMarginPct: 8 });
    expect(q.warnings.join(" ")).toMatch(/does not cover the cost of holding stock/);
  });

  it("VAT is pass-through and never counted as profit", () => {
    const withVat = calculateQuote(QUOTE);
    const noVat = calculateQuote({ ...QUOTE, vatPct: 0 });
    expect(withVat.projectGrossProfit).toBeCloseTo(noVat.projectGrossProfit, 6);
    expect(withVat.totalCustomerQuotation).toBeGreaterThan(noVat.totalCustomerQuotation);
  });

  it("scales linearly with unit count", () => {
    const one = calculateQuote({ ...QUOTE, units: 1 });
    const three = calculateQuote({ ...QUOTE, units: 3 });
    expect(three.hardwareLineTotal).toBeCloseTo(one.hardwareLineTotal * 3, 6);
    // Services are priced per project, not per unit.
    expect(three.implementationPrice).toBeCloseTo(one.implementationPrice, 6);
  });
});
