"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/state/store";
import { Banner, Btn, Card, DataTable, Field, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { num, pct, tk } from "@/lib/format";
import { warningText } from "@/lib/warnings";
import {
  PricingError,
  calculateQuote,
  marginToMarkup,
  markupToMargin,
  priceFromCostAndMargin,
  priceFromCostAndMarkup,
  type QuoteInput,
} from "@/lib/finance/pricing";

export default function PricingCalculator() {
  const { projection: p, lang, t } = useStore();
  const h = p.assumptions.hardware;
  const s = p.assumptions.services;

  const [q, setQ] = useState<QuoteInput>({
    hardwarePurchaseCost: h.unitPrice,
    importLogisticsPct: h.importLogisticsPct,
    warrantyReservePct: h.warrantyReservePct,
    hardwareMarginPct: h.targetGrossMarginPct,
    accessoriesCost: h.ssdUpgradeCost + h.upsCost,
    accessoriesMarginPct: h.accessoriesGrossMarginPct,
    installationCost: 60_000,
    developmentCost: 120_000,
    integrationCost: 45_000,
    supportCost: 40_000,
    serviceMarginPct: 55,
    vatPct: 15,
    units: 1,
  });
  const [mode, setMode] = useState<"margin" | "markup">("margin");

  const set = (k: keyof QuoteInput) => (v: number) => setQ((prev) => ({ ...prev, [k]: v }));

  const result = useMemo(() => {
    try {
      return { ok: true as const, value: calculateQuote(q) };
    } catch (e) {
      return {
        ok: false as const,
        message: e instanceof PricingError ? e.message : "Unexpected error",
      };
    }
  }, [q]);

  // The same cost under both conventions, so the difference is never abstract.
  const demoCost = q.hardwarePurchaseCost * (1 + q.importLogisticsPct / 100);
  const asMargin = (() => {
    try { return priceFromCostAndMargin(demoCost, q.hardwareMarginPct); } catch { return 0; }
  })();
  const asMarkup = (() => {
    try { return priceFromCostAndMarkup(demoCost, q.hardwareMarginPct); } catch { return 0; }
  })();

  return (
    <div>
      <SectionHeader
        title="Pricing Calculator"
        subtitle="Build a client quotation from cost upwards. The calculator is explicit about margin versus markup, because confusing the two is how a hardware line quietly loses money."
        actions={<Btn onClick={() => window.print()}>Print / PDF</Btn>}
      />

      {!result.ok && <Banner tone="critical" title="The inputs do not produce a valid price.">{result.message}</Banner>}

      <div className="grid gap-3 lg:grid-cols-[22rem_1fr]">
        <Card>
          <h3 className="text-sm font-semibold mb-4">Inputs</h3>
          <div className="space-y-3.5">
            <Field label="Hardware purchase cost" value={q.hardwarePurchaseCost} onChange={set("hardwarePurchaseCost")} suffix="Tk" step={5000} hint="Per workstation, from the supplier" />
            <Field label="Import and logistics" value={q.importLogisticsPct} onChange={set("importLogisticsPct")} suffix="%" step={0.5} hint="Freight, duty, clearing, inland. Zero if the cost above is already landed." />
            <Field label="Warranty reserve" value={q.warrantyReservePct} onChange={set("warrantyReservePct")} suffix="%" step={0.5} hint="Held back against an RMA serviced abroad" />
            <Field label="Hardware gross margin" value={q.hardwareMarginPct} onChange={set("hardwareMarginPct")} suffix="%" step={0.5} max={95} />
            <Field label="Accessories cost" value={q.accessoriesCost} onChange={set("accessoriesCost")} suffix="Tk" step={1000} hint="Larger SSD, UPS, cabling" />
            <Field label="Accessories margin" value={q.accessoriesMarginPct} onChange={set("accessoriesMarginPct")} suffix="%" step={1} max={95} />
            <div className="pt-2 border-t hairline" />
            <Field label="Installation cost" value={q.installationCost} onChange={set("installationCost")} suffix="Tk" step={5000} />
            <Field label="Development cost" value={q.developmentCost} onChange={set("developmentCost")} suffix="Tk" step={5000} hint="RAG pipeline, prompts, evaluation, access control" />
            <Field label="Integration cost" value={q.integrationCost} onChange={set("integrationCost")} suffix="Tk" step={5000} />
            <Field label="Year-one support cost" value={q.supportCost} onChange={set("supportCost")} suffix="Tk" step={5000} />
            <Field label="Service gross margin" value={q.serviceMarginPct} onChange={set("serviceMarginPct")} suffix="%" step={1} max={95} />
            <div className="pt-2 border-t hairline" />
            <Field label="VAT on the invoice" value={q.vatPct} onChange={set("vatPct")} suffix="%" step={0.5} hint="Pass-through. Never counted as profit." />
            <Field label="Workstations in this deal" value={q.units} onChange={set("units")} step={1} min={0} />
          </div>
        </Card>

        <div className="space-y-3">
          {result.ok && (
            <>
              <KpiGrid>
                <Kpi label="Hardware price per unit" value={tk(result.value.recommendedHardwarePricePerUnit)} sub={`${pct(result.value.hardwareGrossMarginPct)} margin · ${pct(result.value.hardwareMarkupPct)} markup`} />
                <Kpi label="Implementation price" value={tk(result.value.implementationPrice)} sub={`On ${tk(result.value.serviceCostTotal)} of delivery cost`} />
                <Kpi label="Total customer quotation" value={tk(result.value.totalCustomerQuotation)} sub={`${tk(result.value.subtotalExVat)} + ${tk(result.value.vatAmount)} VAT`} />
                <Kpi label="Project gross profit" value={tk(result.value.projectGrossProfit)} tone={result.value.projectGrossProfit > 0 ? "good" : "critical"} sub={`${pct(result.value.projectGrossMarginPct)} blended margin`} />
              </KpiGrid>

              {result.value.warnings.map((w, i) => (
                <Banner
                  key={i}
                  tone="warning"
                  title={t("Quote পাঠানোর আগে এটা দেখে নিন", "Check this before the quote goes out")}
                >
                  {warningText(w, lang)}
                </Banner>
              ))}

              <Card>
                <h3 className="text-sm font-semibold mb-3">Quotation breakdown</h3>
                <DataTable
                  maxHeight="auto"
                  rows={[
                    { line: "Landed hardware cost", amount: result.value.landedHardwareCostPerUnit * q.units, note: "Per unit times quantity" },
                    { line: "Warranty reserve", amount: result.value.warrantyReservePerUnit * q.units, note: "Set aside, not earnings" },
                    { line: "Accessories cost", amount: q.accessoriesCost * q.units, note: "SSD upgrade, UPS" },
                    { line: "Service delivery cost", amount: result.value.serviceCostTotal, note: "Installation, development, integration, year-one support" },
                    { line: "Total cost", amount: result.value.totalCost, note: "What this deal costs us" },
                    { line: "Hardware line to client", amount: result.value.hardwareLineTotal, note: "Workstation plus accessories" },
                    { line: "Implementation line to client", amount: result.value.implementationPrice, note: "" },
                    { line: "Subtotal before VAT", amount: result.value.subtotalExVat, note: "" },
                    { line: `VAT at ${pct(q.vatPct, 1)}`, amount: result.value.vatAmount, note: "Collected for the government" },
                    { line: "Total quotation", amount: result.value.totalCustomerQuotation, note: "" },
                    { line: "Gross profit", amount: result.value.projectGrossProfit, note: "Contribution to overhead" },
                  ]}
                  cols={[
                    { key: "l", label: "Line", get: (r) => r.line },
                    { key: "a", label: "Amount", get: (r) => tk(r.amount), negative: (r) => r.amount < 0 },
                    { key: "n", label: "Note", get: (r) => r.note },
                  ]}
                />
              </Card>

              <Card>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h3 className="text-sm font-semibold">Margin or markup? The same {pct(q.hardwareMarginPct, 1)} means two different prices.</h3>
                  <div className="flex gap-2 no-print">
                    <Btn variant={mode === "margin" ? "solid" : "ghost"} onClick={() => setMode("margin")}>Margin</Btn>
                    <Btn variant={mode === "markup" ? "solid" : "ghost"} onClick={() => setMode("markup")}>Markup</Btn>
                  </div>
                </div>
                <DataTable
                  maxHeight="auto"
                  rows={[
                    {
                      k: `${pct(q.hardwareMarginPct, 1)} gross margin`,
                      price: asMargin,
                      profit: asMargin - demoCost,
                      equiv: `equals a ${(() => { try { return pct(marginToMarkup(q.hardwareMarginPct)); } catch { return "—"; } })()} markup`,
                    },
                    {
                      k: `${pct(q.hardwareMarginPct, 1)} markup`,
                      price: asMarkup,
                      profit: asMarkup - demoCost,
                      equiv: `equals a ${pct(markupToMargin(q.hardwareMarginPct))} margin`,
                    },
                  ]}
                  cols={[
                    { key: "k", label: "Convention", get: (r) => r.k },
                    { key: "p", label: "Price to client", get: (r) => tk(r.price) },
                    { key: "g", label: "Gross profit", get: (r) => tk(r.profit) },
                    { key: "e", label: "Which is", get: (r) => r.equiv },
                  ]}
                />
                <p className="dim text-xs mt-3 leading-relaxed">
                  The gap on a single workstation is {tk(Math.abs(asMargin - asMarkup))}. Quote the
                  wrong one across {num(10)} deals and the difference is a year of one engineer&apos;s salary.
                  The projection engine uses margin everywhere.
                </p>
              </Card>

              <Card>
                <h3 className="text-sm font-semibold mb-2">How to present this to the client</h3>
                <p className="muted text-sm leading-relaxed">
                  Quote <strong>one solution price of {tk(result.value.subtotalExVat)}</strong>, not
                  a hardware line and a services line. A buyer who sees the workstation itemised
                  will search for it, find an international price, and spend the meeting arguing
                  about the box instead of the outcome. If procurement insists on a breakdown, give
                  it by work package — platform, knowledge base, integration, training, year-one
                  support — not by part number. For reference, the current model prices the standard
                  bundle at {tk(p.hardwareEconomics.bundleSell)} of hardware plus{" "}
                  {tk(s.implementationPrice)} of implementation.
                </p>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
