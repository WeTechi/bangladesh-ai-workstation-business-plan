/**
 * Pricing primitives and the solution-quotation calculator.
 *
 * The one mistake that destroys hardware resale businesses is confusing MARKUP
 * with MARGIN. A 25% markup on Tk 550,000 gives Tk 687,500 and a 20.0% margin.
 * A 25% margin on the same cost needs Tk 733,333. Every function here is
 * explicit about which one it means, and the two are covered by unit tests.
 */

export class PricingError extends Error {}

const EPS = 1e-9;

export function isFiniteNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

/** Guard every public input. Returns the number or throws with a useful message. */
export function requireNonNegative(value: number, name: string): number {
  if (!isFiniteNumber(value)) throw new PricingError(`${name} must be a finite number`);
  if (value < 0) throw new PricingError(`${name} cannot be negative (got ${value})`);
  return value;
}

export function requirePercentBelow100(value: number, name: string): number {
  if (!isFiniteNumber(value)) throw new PricingError(`${name} must be a finite number`);
  if (value < 0) throw new PricingError(`${name} cannot be negative (got ${value})`);
  if (value >= 100 - EPS) {
    throw new PricingError(
      `${name} must be below 100%. A 100% gross margin implies zero cost, which is not a price you can quote.`,
    );
  }
  return value;
}

/** margin 20% -> markup 25% */
export function marginToMarkup(marginPct: number): number {
  requirePercentBelow100(marginPct, "margin");
  return (marginPct / (100 - marginPct)) * 100;
}

/** markup 25% -> margin 20% */
export function markupToMargin(markupPct: number): number {
  requireNonNegative(markupPct, "markup");
  return (markupPct / (100 + markupPct)) * 100;
}

/** price such that (price - cost) / price === margin */
export function priceFromCostAndMargin(cost: number, marginPct: number): number {
  requireNonNegative(cost, "cost");
  requirePercentBelow100(marginPct, "margin");
  return cost / (1 - marginPct / 100);
}

/** price such that price === cost * (1 + markup) */
export function priceFromCostAndMarkup(cost: number, markupPct: number): number {
  requireNonNegative(cost, "cost");
  requireNonNegative(markupPct, "markup");
  return cost * (1 + markupPct / 100);
}

/** The inverse used when we only know the street price and the margin we believe is in it. */
export function costFromPriceAndMargin(price: number, marginPct: number): number {
  requireNonNegative(price, "price");
  requirePercentBelow100(marginPct, "margin");
  return price * (1 - marginPct / 100);
}

export function grossMarginPct(revenue: number, cost: number): number {
  if (Math.abs(revenue) < EPS) return 0;
  return ((revenue - cost) / revenue) * 100;
}

export interface QuoteInput {
  /** What we pay the supplier, ex-works, per unit. */
  hardwarePurchaseCost: number;
  /** Freight, duty, VAT at import, C&F, inland delivery, as a percentage of purchase cost. */
  importLogisticsPct: number;
  /** Money held back per unit against an RMA that must travel to Shenzhen. */
  warrantyReservePct: number;
  /** Desired GROSS MARGIN on the hardware line. */
  hardwareMarginPct: number;
  /** Accessories we always add: larger SSD, UPS, cabling. Cost. */
  accessoriesCost: number;
  accessoriesMarginPct: number;
  /** Our internal delivery cost for each work package. */
  installationCost: number;
  developmentCost: number;
  integrationCost: number;
  /** Internal cost of delivering year-1 support. */
  supportCost: number;
  /** Desired GROSS MARGIN on the services bundle. */
  serviceMarginPct: number;
  /** VAT charged to the client on the invoice. Pass-through, not our income. */
  vatPct: number;
  units: number;
}

export interface QuoteOutput {
  units: number;
  landedHardwareCostPerUnit: number;
  warrantyReservePerUnit: number;
  hardwareCostBasisPerUnit: number;
  recommendedHardwarePricePerUnit: number;
  hardwareMarkupPct: number;
  accessoriesPrice: number;
  hardwareLineTotal: number;
  hardwareCostTotal: number;
  hardwareGrossProfit: number;
  hardwareGrossMarginPct: number;
  serviceCostTotal: number;
  implementationPrice: number;
  serviceGrossProfit: number;
  serviceGrossMarginPct: number;
  subtotalExVat: number;
  vatAmount: number;
  totalCustomerQuotation: number;
  totalCost: number;
  projectGrossProfit: number;
  projectGrossMarginPct: number;
  /** What the deal contributes after the warranty reserve is set aside. */
  projectContribution: number;
  warnings: string[];
}

/**
 * Build a complete customer quotation from cost inputs.
 *
 * Deliberate choice: the warranty reserve is treated as a COST, not as profit.
 * The unit's full-device warranty is one year and is serviced by the
 * manufacturer in Shenzhen, so a failed board means freight and weeks of
 * downtime. Pricing that reserve into the deal is the only honest way to offer
 * an SLA in Bangladesh.
 */
export function calculateQuote(input: QuoteInput): QuoteOutput {
  const warnings: string[] = [];

  const units = requireNonNegative(input.units, "units");
  if (units === 0) warnings.push("Unit count is zero: this quote has no hardware in it.");

  const purchase = requireNonNegative(input.hardwarePurchaseCost, "hardwarePurchaseCost");
  const logisticsPct = requireNonNegative(input.importLogisticsPct, "importLogisticsPct");
  const warrantyPct = requireNonNegative(input.warrantyReservePct, "warrantyReservePct");
  const hwMargin = requirePercentBelow100(input.hardwareMarginPct, "hardwareMarginPct");
  const accCost = requireNonNegative(input.accessoriesCost, "accessoriesCost");
  const accMargin = requirePercentBelow100(input.accessoriesMarginPct, "accessoriesMarginPct");
  const svcMargin = requirePercentBelow100(input.serviceMarginPct, "serviceMarginPct");
  const vatPct = requireNonNegative(input.vatPct, "vatPct");

  const installation = requireNonNegative(input.installationCost, "installationCost");
  const development = requireNonNegative(input.developmentCost, "developmentCost");
  const integration = requireNonNegative(input.integrationCost, "integrationCost");
  const support = requireNonNegative(input.supportCost, "supportCost");

  const landed = purchase * (1 + logisticsPct / 100);
  const warrantyReserve = landed * (warrantyPct / 100);
  const costBasis = landed + warrantyReserve;

  const hardwarePricePerUnit = priceFromCostAndMargin(costBasis, hwMargin);
  const accessoriesPrice = priceFromCostAndMargin(accCost, accMargin);

  const hardwareLineTotal = hardwarePricePerUnit * units + accessoriesPrice * units;
  const hardwareCostTotal = costBasis * units + accCost * units;
  const hardwareGrossProfit = hardwareLineTotal - hardwareCostTotal;

  const serviceCostTotal = installation + development + integration + support;
  const implementationPrice = priceFromCostAndMargin(serviceCostTotal, svcMargin);
  const serviceGrossProfit = implementationPrice - serviceCostTotal;

  const subtotalExVat = hardwareLineTotal + implementationPrice;
  const vatAmount = subtotalExVat * (vatPct / 100);
  const totalCost = hardwareCostTotal + serviceCostTotal;
  const projectGrossProfit = subtotalExVat - totalCost;

  if (serviceCostTotal === 0 && implementationPrice === 0) {
    warnings.push(
      "No service content in this quote. Selling the box alone puts you in a price fight you cannot win.",
    );
  }
  const hardwareShare = subtotalExVat > 0 ? hardwareLineTotal / subtotalExVat : 0;
  if (hardwareShare > 0.7 && subtotalExVat > 0) {
    warnings.push(
      `Hardware is ${(hardwareShare * 100).toFixed(0)}% of this quote. The client can price-check the box online; keep hardware under ~60% of the deal or quote one bundled solution price.`,
    );
  }
  if (hwMargin < 12) {
    warnings.push(
      `Hardware margin of ${hwMargin.toFixed(1)}% does not cover the cost of holding stock, RMA freight and the credit period.`,
    );
  }

  return {
    units,
    landedHardwareCostPerUnit: landed,
    warrantyReservePerUnit: warrantyReserve,
    hardwareCostBasisPerUnit: costBasis,
    recommendedHardwarePricePerUnit: hardwarePricePerUnit,
    hardwareMarkupPct: marginToMarkup(hwMargin),
    accessoriesPrice,
    hardwareLineTotal,
    hardwareCostTotal,
    hardwareGrossProfit,
    hardwareGrossMarginPct: grossMarginPct(hardwareLineTotal, hardwareCostTotal),
    serviceCostTotal,
    implementationPrice,
    serviceGrossProfit,
    serviceGrossMarginPct: grossMarginPct(implementationPrice, serviceCostTotal),
    subtotalExVat,
    vatAmount,
    totalCustomerQuotation: subtotalExVat + vatAmount,
    totalCost,
    projectGrossProfit,
    projectGrossMarginPct: grossMarginPct(subtotalExVat, totalCost),
    // Contribution to fixed overhead. The warranty reserve is already inside
    // hardwareCostTotal, so this figure is what the deal leaves behind after
    // every cost that the deal itself causes.
    projectContribution: projectGrossProfit,
    warnings,
  };
}
