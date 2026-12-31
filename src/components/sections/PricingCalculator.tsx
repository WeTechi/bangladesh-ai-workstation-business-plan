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
        title={t("Pricing Calculator", "Pricing Calculator")}
        subtitle={t(
          "খরচ থেকে শুরু করে client-এর quotation বানান। এখানে margin আর markup আলাদা করে দেখানো হয়, কারণ এই দুটো গুলিয়ে ফেলেই hardware-এর লাইনে চুপচাপ লোকসান হয়।",
          "Build a client quotation from cost upwards. The calculator is explicit about margin versus markup, because confusing the two is how a hardware line quietly loses money.",
        )}
        actions={<Btn onClick={() => window.print()}>Print / PDF</Btn>}
      />

      {!result.ok && <Banner tone="critical" title={t("এই input দিয়ে বৈধ দাম হয় না।", "The inputs do not produce a valid price.")}>{result.message}</Banner>}

      <div className="grid gap-3 lg:grid-cols-[22rem_1fr]">
        <Card>
          <h3 className="text-sm font-semibold mb-4">{t("Input", "Inputs")}</h3>
          <div className="space-y-3.5">
            <Field label={t("Hardware-এর কেনা দাম", "Hardware purchase cost")} value={q.hardwarePurchaseCost} onChange={set("hardwarePurchaseCost")} suffix="Tk" step={5000} hint={t("প্রতি workstation, supplier-এর কাছ থেকে", "Per workstation, from the supplier")} />
            <Field label={t("Import ও logistics", "Import and logistics")} value={q.importLogisticsPct} onChange={set("importLogisticsPct")} suffix="%" step={0.5} hint={t("ভাড়া, শুল্ক, ছাড়করণ, দেশের ভেতরের পরিবহন। উপরের দামটা যদি landed হয় তবে শূন্য দিন।", "Freight, duty, clearing, inland. Zero if the cost above is already landed.")} />
            <Field label={t("Warranty সংরক্ষণ", "Warranty reserve")} value={q.warrantyReservePct} onChange={set("warrantyReservePct")} suffix="%" step={0.5} hint={t("বিদেশে RMA করাতে হলে তার জন্য সরিয়ে রাখা", "Held back against an RMA serviced abroad")} />
            <Field label={t("Hardware gross margin", "Hardware gross margin")} value={q.hardwareMarginPct} onChange={set("hardwareMarginPct")} suffix="%" step={0.5} max={95} />
            <Field label={t("Accessories-এর খরচ", "Accessories cost")} value={q.accessoriesCost} onChange={set("accessoriesCost")} suffix="Tk" step={1000} hint={t("বড় SSD, UPS, তার", "Larger SSD, UPS, cabling")} />
            <Field label={t("Accessories margin", "Accessories margin")} value={q.accessoriesMarginPct} onChange={set("accessoriesMarginPct")} suffix="%" step={1} max={95} />
            <div className="pt-2 border-t hairline" />
            <Field label={t("Installation খরচ", "Installation cost")} value={q.installationCost} onChange={set("installationCost")} suffix="Tk" step={5000} />
            <Field label={t("Development খরচ", "Development cost")} value={q.developmentCost} onChange={set("developmentCost")} suffix="Tk" step={5000} hint={t("RAG pipeline, prompt, evaluation, access control", "RAG pipeline, prompts, evaluation, access control")} />
            <Field label={t("Integration খরচ", "Integration cost")} value={q.integrationCost} onChange={set("integrationCost")} suffix="Tk" step={5000} />
            <Field label={t("প্রথম বছরের support খরচ", "Year-one support cost")} value={q.supportCost} onChange={set("supportCost")} suffix="Tk" step={5000} />
            <Field label={t("Service gross margin", "Service gross margin")} value={q.serviceMarginPct} onChange={set("serviceMarginPct")} suffix="%" step={1} max={95} />
            <div className="pt-2 border-t hairline" />
            <Field label={t("Invoice-এ VAT", "VAT on the invoice")} value={q.vatPct} onChange={set("vatPct")} suffix="%" step={0.5} hint={t("শুধু পার হয়ে যায়। কখনোই লাভ হিসেবে ধরা হয় না।", "Pass-through. Never counted as profit.")} />
            <Field label={t("এই deal-এ কতগুলো workstation", "Workstations in this deal")} value={q.units} onChange={set("units")} step={1} min={0} />
          </div>
        </Card>

        <div className="space-y-3">
          {result.ok && (
            <>
              <KpiGrid>
                <Kpi label={t("প্রতি unit hardware-এর দাম", "Hardware price per unit")} value={tk(result.value.recommendedHardwarePricePerUnit)} sub={`${pct(result.value.hardwareGrossMarginPct)} margin · ${pct(result.value.hardwareMarkupPct)} markup`} />
                <Kpi label={t("Implementation-এর দাম", "Implementation price")} value={tk(result.value.implementationPrice)} sub={t(`${tk(result.value.serviceCostTotal)} delivery খরচের উপর`, `On ${tk(result.value.serviceCostTotal)} of delivery cost`)} />
                <Kpi label={t("Client-কে মোট quotation", "Total customer quotation")} value={tk(result.value.totalCustomerQuotation)} sub={`${tk(result.value.subtotalExVat)} + ${tk(result.value.vatAmount)} VAT`} />
                <Kpi label={t("Project gross profit", "Project gross profit")} value={tk(result.value.projectGrossProfit)} tone={result.value.projectGrossProfit > 0 ? "good" : "critical"} sub={t(`মিশ্র margin ${pct(result.value.projectGrossMarginPct)}`, `${pct(result.value.projectGrossMarginPct)} blended margin`)} />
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
                <h3 className="text-sm font-semibold mb-3">{t("Quotation-এর ভাঙানো হিসাব", "Quotation breakdown")}</h3>
                <DataTable
                  maxHeight="auto"
                  rows={[
                    { line: t("Landed hardware খরচ", "Landed hardware cost"), amount: result.value.landedHardwareCostPerUnit * q.units, note: t("প্রতি unit গুণ সংখ্যা", "Per unit times quantity") },
                    { line: t("Warranty সংরক্ষণ", "Warranty reserve"), amount: result.value.warrantyReservePerUnit * q.units, note: t("সরিয়ে রাখা, আয় নয়", "Set aside, not earnings") },
                    { line: t("Accessories খরচ", "Accessories cost"), amount: q.accessoriesCost * q.units, note: t("SSD upgrade, UPS", "SSD upgrade, UPS") },
                    { line: t("Service delivery খরচ", "Service delivery cost"), amount: result.value.serviceCostTotal, note: t("Installation, development, integration, প্রথম বছরের support", "Installation, development, integration, year-one support") },
                    { line: t("মোট খরচ", "Total cost"), amount: result.value.totalCost, note: t("এই deal-টা আমাদের যত খরচ", "What this deal costs us") },
                    { line: t("Client-কে hardware লাইন", "Hardware line to client"), amount: result.value.hardwareLineTotal, note: t("Workstation ও accessories", "Workstation plus accessories") },
                    { line: t("Client-কে implementation লাইন", "Implementation line to client"), amount: result.value.implementationPrice, note: "" },
                    { line: t("VAT-এর আগে উপমোট", "Subtotal before VAT"), amount: result.value.subtotalExVat, note: "" },
                    { line: t(`${pct(q.vatPct, 1)} হারে VAT`, `VAT at ${pct(q.vatPct, 1)}`), amount: result.value.vatAmount, note: t("সরকারের জন্য আদায় করা", "Collected for the government") },
                    { line: t("মোট quotation", "Total quotation"), amount: result.value.totalCustomerQuotation, note: "" },
                    { line: t("Gross profit", "Gross profit"), amount: result.value.projectGrossProfit, note: t("Overhead-এ অবদান", "Contribution to overhead") },
                  ]}
                  cols={[
                    { key: "l", label: t("খাত", "Line"), get: (r) => r.line },
                    { key: "a", label: t("পরিমাণ", "Amount"), get: (r) => tk(r.amount), negative: (r) => r.amount < 0 },
                    { key: "n", label: "Note", get: (r) => r.note },
                  ]}
                />
              </Card>

              <Card>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h3 className="text-sm font-semibold">
                    {t(
                      `Margin না markup? একই ${pct(q.hardwareMarginPct, 1)} দুই রকম দাম বোঝায়।`,
                      `Margin or markup? The same ${pct(q.hardwareMarginPct, 1)} means two different prices.`,
                    )}
                  </h3>
                  <div className="flex gap-2 no-print">
                    <Btn variant={mode === "margin" ? "solid" : "ghost"} onClick={() => setMode("margin")}>Margin</Btn>
                    <Btn variant={mode === "markup" ? "solid" : "ghost"} onClick={() => setMode("markup")}>Markup</Btn>
                  </div>
                </div>
                <DataTable
                  maxHeight="auto"
                  rows={[
                    {
                      k: t(`${pct(q.hardwareMarginPct, 1)} gross margin`, `${pct(q.hardwareMarginPct, 1)} gross margin`),
                      price: asMargin,
                      profit: asMargin - demoCost,
                      equiv: t(`সমান ${(() => { try { return pct(marginToMarkup(q.hardwareMarginPct)); } catch { return "—"; } })()} markup`, `equals a ${(() => { try { return pct(marginToMarkup(q.hardwareMarginPct)); } catch { return "—"; } })()} markup`),
                    },
                    {
                      k: t(`${pct(q.hardwareMarginPct, 1)} markup`, `${pct(q.hardwareMarginPct, 1)} markup`),
                      price: asMarkup,
                      profit: asMarkup - demoCost,
                      equiv: t(`সমান ${pct(markupToMargin(q.hardwareMarginPct))} margin`, `equals a ${pct(markupToMargin(q.hardwareMarginPct))} margin`),
                    },
                  ]}
                  cols={[
                    { key: "k", label: t("পদ্ধতি", "Convention"), get: (r) => r.k },
                    { key: "p", label: t("Client-এর দাম", "Price to client"), get: (r) => tk(r.price) },
                    { key: "g", label: t("Gross profit", "Gross profit"), get: (r) => tk(r.profit) },
                    { key: "e", label: t("অর্থাৎ", "Which is"), get: (r) => r.equiv },
                  ]}
                />
                <p className="dim text-xs mt-3 leading-relaxed">
                  The gap on a single workstation is {tk(Math.abs(asMargin - asMarkup))}. Quote the
                  wrong one across {num(10)} deals and the difference is a year of one engineer&apos;s salary.
                  The projection engine uses margin everywhere.
                </p>
              </Card>

              <Card>
                <h3 className="text-sm font-semibold mb-2">
                  {t("Client-কে কীভাবে দেবেন", "How to present this to the client")}
                </h3>
                <p className="muted text-sm leading-relaxed">
                  {t("একটাই solution price দিন — ", "Quote ")}
                  <strong>
                    {t(tk(result.value.subtotalExVat), `one solution price of ${tk(result.value.subtotalExVat)}`)}
                  </strong>
                  {t(
                    " — hardware-এর আলাদা লাইন আর service-এর আলাদা লাইন নয়। যে buyer workstation-টা আলাদা করে দেখবে, সে ওটা খুঁজে আন্তর্জাতিক দাম বের করে ফেলবে, আর পুরো মিটিং বাক্স নিয়ে দরদাম করেই কাটবে — ফলাফল নিয়ে নয়। Procurement যদি ভাঙানো হিসাব চায়, work package ধরে দিন — platform, knowledge base, integration, training, প্রথম বছরের support — part number ধরে নয়।",
                    ", not a hardware line and a services line. A buyer who sees the workstation itemised will search for it, find an international price, and spend the meeting arguing about the box instead of the outcome. If procurement insists on a breakdown, give it by work package — platform, knowledge base, integration, training, year-one support — not by part number.",
                  )}
                  {t(
                    ` তুলনার জন্য: এখনকার model-এ standard bundle-এর দাম ${tk(p.hardwareEconomics.bundleSell)} hardware আর ${tk(s.implementationPrice)} implementation।`,
                    ` For reference, the current model prices the standard bundle at ${tk(p.hardwareEconomics.bundleSell)} of hardware plus ${tk(s.implementationPrice)} of implementation.`,
                  )}
                </p>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
