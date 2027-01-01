"use client";

import { useState } from "react";
import { useStore } from "@/state/store";
import { SCENARIO_LABEL } from "@/lib/i18n";

/**
 * On GitHub Pages there is no Node process, so /api/scenarios does not exist.
 * Offering buttons that can only 404 is worse than not offering them: the CSV
 * export below is the portable way to move a working set between machines.
 */
const STATIC_BUILD = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
import { Banner, Btn, Card, DataTable, Field, SectionHeader } from "@/components/ui";
import { downloadCsv, toCsv } from "@/lib/csv";
import { num, pct, tk } from "@/lib/format";

function Group({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <Card>
      <h3 className="text-sm font-semibold">{title}</h3>
      {note && <p className="dim text-xs mt-1 mb-4 leading-relaxed">{note}</p>}
      <div className="grid gap-3.5 sm:grid-cols-2 mt-3">{children}</div>
    </Card>
  );
}

export default function Settings() {
  const { assumptions: a, update, reset, resetAll, projection, saveToServer, loadFromServer, theme, toggleTheme, dirty, t } = useStore();
  const [msg, setMsg] = useState<string>("");

  const h = a.hardware;
  const s = a.services;
  const pl = a.pipeline;
  const o = a.opex;

  return (
    <div>
      <SectionHeader
        title={t("সেটিংস", "Settings")}
        subtitle={t(
          `${SCENARIO_LABEL[a.scenarioId].bn} scenario সম্পাদনা করছেন। পরিবর্তন সাথে সাথে প্রতিটি pages-এ লাগে আর এই browser-এ জমা থাকে; এক মেশিন থেকে আরেকটায় নিতে "Server-এ রাখুন" ব্যবহার করুন।`,
          `Editing the ${a.scenarioLabel} scenario. Changes apply instantly across every page and are kept in this browser; use Save to the server to share them between machines.`,
        )}
        actions={
          <>
            <Btn onClick={toggleTheme}>
              {theme === "light" ? t("ডার্ক মোড", "Dark mode") : t("লাইট মোড", "Light mode")}
            </Btn>
            {!STATIC_BUILD && (
              <>
                <Btn onClick={async () => setMsg(await saveToServer())}>{t("Server-এ রাখুন", "Save to server")}</Btn>
                <Btn onClick={async () => setMsg(await loadFromServer())}>{t("Server থেকে আনুন", "Load from server")}</Btn>
              </>
            )}
            <Btn onClick={reset}>{t("এই scenario রিসেট", "Reset this scenario")}</Btn>
            <Btn onClick={resetAll}>{t("সব রিসেট", "Reset all")}</Btn>
          </>
        }
      />

      {msg && <Banner tone="info" title={t("Server", "Server")}>{msg}</Banner>}
      {dirty && (
        <Banner
          tone="warning"
          title={t(
            "এই assumption গুলো মূল default থেকে বদলানো হয়েছে।",
            "These assumptions have been changed from the shipped defaults.",
          )}
        >
          {t(
            "এখান থেকে যা কিছু export বা print করবেন, তাতে আপনার পরিবর্তনগুলোই থাকবে — repository-তে রাখা মূল সংস্করণ নয়। repository-র সংস্করণে ফিরতে “সব রিসেট” চাপুন।",
            "Anything exported or printed from here reflects your edits, not the committed baseline. Use Reset all to return to the version in the repository.",
          )}
        </Banner>
      )}

      <div className="space-y-3">
        <Card>
          <h3 className="text-sm font-semibold">
            {t(`অনিশ্চিত ${tk(h.unitPrice)}`, `The unconfirmed ${tk(h.unitPrice)}`)}
          </h3>
          <p className="dim text-xs mt-1 leading-relaxed">
            {t(
              "Supplier এই দুটোর কোনটা বুঝিয়েছেন, তার উপরেই বাকি সবকিছু নির্ভর করে। Model অনুমান করতে রাজি নয়: একটা বেছে দিন, engine সেই অনুযায়ী চলবে।",
              "Everything downstream depends on which of these two the supplier meant. The model refuses to guess: pick one and the engine behaves accordingly.",
            )}
          </p>
          <div className="flex gap-2 mt-3">
            <Btn
              variant={h.priceType === "cost" ? "solid" : "ghost"}
              onClick={() => update((d) => { d.hardware.priceType = "cost"; })}
            >
              {t("এটা আমাদের কেনা দাম", "It is OUR purchase cost")}
            </Btn>
            <Btn
              variant={h.priceType === "sell" ? "solid" : "ghost"}
              onClick={() => update((d) => { d.hardware.priceType = "sell"; })}
            >
              {t("এটা CLIENT-এর দাম", "It is the CLIENT price")}
            </Btn>
          </div>
          <div className="mt-4">
            <DataTable
              maxHeight="auto"
              rows={[
                { k: t("প্রতি unit landed cost", "Landed cost per unit"), v: tk(projection.hardwareEconomics.landedCostPerUnit), n: projection.hardwareEconomics.costIsDerived ? t("Target margin থেকে বের করা — নিশ্চিত নয়", "Derived from the target margin — not confirmed") : t("যা লেখা হয়েছে", "As entered") },
                { k: t("Client-এর কাছে workstation-এর দাম", "Workstation price to client"), v: tk(projection.hardwareEconomics.sellPricePerUnit), n: "" },
                { k: t("Client-এর কাছে accessories", "Accessories to client"), v: tk(projection.hardwareEconomics.accessoriesSell), n: t("SSD upgrade ও UPS", "SSD upgrade and UPS") },
                { k: t("Bundle-এর দাম", "Bundle price"), v: tk(projection.hardwareEconomics.bundleSell), n: t("Invoice-এ hardware লাইনের মূল্য", "What the hardware line is worth on the invoice") },
                { k: t("প্রতি deal-এ gross profit", "Gross profit per deal"), v: tk(projection.hardwareEconomics.grossProfitPerUnit), n: `${pct(projection.hardwareEconomics.grossMarginPct)} margin, ${pct(projection.hardwareEconomics.markupPct)} markup` },
              ]}
              cols={[
                { key: "k", label: "", get: (r) => r.k },
                { key: "v", label: t("মান", "Value"), get: (r) => r.v },
                { key: "n", label: t("মন্তব্য", "Note"), get: (r) => r.n },
              ]}
            />
          </div>
        </Card>

        <Group
          title={t("মূলধন", "Capital")}
          note={t("Partner-দের দেওয়া টাকা financing। এটা কখনো revenue হিসেবে আসে না।", "Partner contributions are financing. They never appear as revenue.")}
        >
          <Field label={t("মোট বিনিয়োগ", "Total investment")} value={a.totalInvestment} onChange={(v) => update((d) => { d.totalInvestment = v; })} suffix="Tk" step={50000} />
          <Field label={t("Projection-এর দৈর্ঘ্য", "Projection length")} value={a.projectionMonths} onChange={(v) => update((d) => { d.projectionMonths = Math.max(1, Math.min(120, v)); })} suffix="months" step={6} />
          {a.partners.map((p, i) => (
            <Field
              key={p.name + "c"}
              label={t(`${p.name} — দেওয়া টাকা`, `${p.name} — cash in`)}
              value={p.cashContribution}
              onChange={(v) => update((d) => { d.partners[i].cashContribution = v; })}
              suffix="Tk"
              step={50000}
            />
          ))}
          {a.partners.map((p, i) => (
            <Field
              key={p.name + "o"}
              label={t(`${p.name} — মালিকানা`, `${p.name} — ownership`)}
              value={p.ownershipPct}
              onChange={(v) => update((d) => { d.partners[i].ownershipPct = v; })}
              suffix="%"
              step={1}
            />
          ))}
        </Group>

        <Group
          title={t("Hardware", "Hardware")}
          note={t("ব্যবসার কত working capital লাগবে, এই lever গুলোই তা ঠিক করে।", "The levers that decide how much working capital the business needs.")}
        >
          <Field label={t("Unit-এর দাম", "Unit price")} value={h.unitPrice} onChange={(v) => update((d) => { d.hardware.unitPrice = v; })} suffix="Tk" step={10000} />
          <Field label={t("Import ও logistics", "Import and logistics")} value={h.importLogisticsPct} onChange={(v) => update((d) => { d.hardware.importLogisticsPct = v; })} suffix="%" step={0.5} />
          <Field label={t("Warranty সংরক্ষণ", "Warranty reserve")} value={h.warrantyReservePct} onChange={(v) => update((d) => { d.hardware.warrantyReservePct = v; })} suffix="%" step={0.5} hint={t("RMA বিদেশে যায়; এই টাকাটা সেটার জন্য", "RMA travels abroad; this funds it")} />
          <Field label={t("লক্ষ্য gross margin", "Target gross margin")} value={h.targetGrossMarginPct} onChange={(v) => update((d) => { d.hardware.targetGrossMarginPct = v; })} suffix="%" step={0.5} max={95} />
          <Field label={t("SSD upgrade-এর খরচ", "SSD upgrade cost")} value={h.ssdUpgradeCost} onChange={(v) => update((d) => { d.hardware.ssdUpgradeCost = v; })} suffix="Tk" step={1000} hint={t("সাথে দেওয়া 1TB-তে model-এর ভাণ্ডার আঁটবে না", "1TB stock will not hold a model library")} />
          <Field label={t("UPS-এর খরচ", "UPS cost")} value={h.upsCost} onChange={(v) => update((d) => { d.hardware.upsCost = v; })} suffix="Tk" step={1000} />
          <Field label={t("Accessories margin", "Accessories margin")} value={h.accessoriesGrossMarginPct} onChange={(v) => update((d) => { d.hardware.accessoriesGrossMarginPct = v; })} suffix="%" step={1} max={95} />
          <Field label={t("Stock আসার সময়", "Stock lead time")} value={h.inventoryLeadTimeMonths} onChange={(v) => update((d) => { d.hardware.inventoryLeadTimeMonths = Math.max(0, v); })} suffix="months" step={1} hint={t("শূন্য মানে কেবল client-এর advance ব্যাংকে ঢোকার পরেই order", "Zero means ordering only against a cleared client advance")} />
          <Field label={t("Client advance", "Client advance")} value={h.clientPaymentTerms.onOrder} onChange={(v) => update((d) => { d.hardware.clientPaymentTerms.onOrder = v; d.hardware.clientPaymentTerms.onDelivery = Math.max(0, 100 - v - d.hardware.clientPaymentTerms.onAcceptance); })} suffix="%" step={5} hint={t("Delivery-র অংশটা নিজে থেকে বদলে মোট ১০০% রাখে", "On delivery adjusts to keep the terms at 100%")} />
          <label className="block">
            <span className="dim text-[0.7rem] font-semibold uppercase tracking-wider">
              {t("Demo unit", "Demo unit")}
            </span>
            <span className="mt-1 flex gap-2">
              <Btn variant={h.demoUnitPurchased ? "solid" : "ghost"} onClick={() => update((d) => { d.hardware.demoUnitPurchased = true; })}>{t("কেনা", "Bought")}</Btn>
              <Btn variant={!h.demoUnitPurchased ? "solid" : "ghost"} onClick={() => update((d) => { d.hardware.demoUnitPurchased = false; })}>{t("Consignment", "Consigned")}</Btn>
            </span>
            <span className="dim text-[0.68rem] mt-1 block leading-snug">
              {t(
                `Consignment-এ প্রথম মাসে ${tk(projection.hardwareEconomics.landedCostPerUnit + projection.hardwareEconomics.accessoriesCost)} ব্যাংকেই থেকে যায়।`,
                `Consignment keeps ${tk(projection.hardwareEconomics.landedCostPerUnit + projection.hardwareEconomics.accessoriesCost)} in the bank in month 1.`,
              )}
            </span>
          </label>
        </Group>

        <Group
          title={t("Service-এর দাম", "Service pricing")}
          note={t("Client-কে আসলে যে দামগুলো বলা হয়।", "The prices a client is actually asked to pay.")}
        >
          <Field label={t("টাকা নিয়ে pilot", "Paid pilot")} value={s.pilotPrice} onChange={(v) => update((d) => { d.services.pilotPrice = v; })} suffix="Tk" step={5000} />
          <Field label={t("Pilot-এ শ্রম", "Pilot effort")} value={s.pilotEngineerDays} onChange={(v) => update((d) => { d.services.pilotEngineerDays = v; })} suffix="days" step={1} />
          <Field label={t("Implementation", "Implementation")} value={s.implementationPrice} onChange={(v) => update((d) => { d.services.implementationPrice = v; })} suffix="Tk" step={25000} />
          <Field label={t("Implementation-এ শ্রম", "Implementation effort")} value={s.implementationEngineerDays} onChange={(v) => update((d) => { d.services.implementationEngineerDays = v; })} suffix="days" step={1} />
          <Field label={t("বার্ষিক রক্ষণাবেক্ষণ চুক্তি", "Annual maintenance contract")} value={s.amcAnnualPrice} onChange={(v) => update((d) => { d.services.amcAnnualPrice = v; })} suffix="Tk/yr" step={10000} />
          <Field label={t("AMC নেওয়ার হার", "AMC attach rate")} value={s.amcAttachRatePct} onChange={(v) => update((d) => { d.services.amcAttachRatePct = v; })} suffix="%" step={5} max={100} />
          <Field label={t("Managed service", "Managed service")} value={s.managedMonthlyPrice} onChange={(v) => update((d) => { d.services.managedMonthlyPrice = v; })} suffix="Tk/mo" step={2500} />
          <Field label={t("Managed নেওয়ার হার", "Managed attach rate")} value={s.managedAttachRatePct} onChange={(v) => update((d) => { d.services.managedAttachRatePct = v; })} suffix="%" step={5} max={100} />
          <Field label={t("Training session", "Training session")} value={s.trainingSessionPrice} onChange={(v) => update((d) => { d.services.trainingSessionPrice = v; })} suffix="Tk" step={5000} />
          <Field label={t("Consulting-এর দৈনিক হার", "Consulting day rate")} value={s.consultingDayRate} onChange={(v) => update((d) => { d.services.consultingDayRate = v; })} suffix="Tk/day" step={2500} />
          <Field label={t("মাসে consulting-এর দিন", "Consulting days a month")} value={s.consultingBillableDaysPerMonth} onChange={(v) => update((d) => { d.services.consultingBillableDaysPerMonth = v; })} suffix="days" step={0.5} />
          <Field label={t("প্রতি engineer-এর billable দিন", "Billable days per engineer")} value={s.billableDaysPerEngineerMonth} onChange={(v) => update((d) => { d.services.billableDaysPerEngineerMonth = v; })} suffix="days/mo" step={1} hint={t("মিটিং আর দাপ্তরিক কাজ ধরলে ~২২ কর্মদিবসের ১৬টা বাস্তবসম্মত", "16 of ~22 working days is realistic once meetings and admin are counted")} />
          <Field label={t("Subcontract-এর দৈনিক হার", "Subcontract day rate")} value={s.subcontractDayRate} onChange={(v) => update((d) => { d.services.subcontractDayRate = v; })} suffix="Tk/day" step={500} />
          <Field label={t("প্রতি delivery দিনে সরাসরি খরচ", "Direct cost per delivery day")} value={s.internalEngineerDayCost} onChange={(v) => update((d) => { d.services.internalEngineerDayCost = v; })} suffix="Tk/day" step={100} hint={t("বেতন বাদে: যাতায়াত, ব্যবহার্য জিনিস, সরঞ্জাম", "Non-salary only: travel, consumables, tooling")} />
        </Group>

        <Group
          title={t("Sales funnel", "Sales funnel")}
          note={t("Model-এর প্রতিটি revenue সংখ্যা এই হারগুলো থেকেই আসে।", "These rates drive every revenue figure in the model.")}
        >
          <Field label={t("Lead থেকে qualified", "Lead to qualified")} value={pl.leadToQualifiedPct} onChange={(v) => update((d) => { d.pipeline.leadToQualifiedPct = v; })} suffix="%" step={1} max={100} />
          <Field label={t("Qualified থেকে মিটিং", "Qualified to meeting")} value={pl.qualifiedToMeetingPct} onChange={(v) => update((d) => { d.pipeline.qualifiedToMeetingPct = v; })} suffix="%" step={1} max={100} />
          <Field label={t("মিটিং থেকে demo", "Meeting to demo")} value={pl.meetingToDemoPct} onChange={(v) => update((d) => { d.pipeline.meetingToDemoPct = v; })} suffix="%" step={1} max={100} />
          <Field label={t("Demo থেকে pilot প্রস্তাব", "Demo to pilot proposal")} value={pl.demoToPilotProposalPct} onChange={(v) => update((d) => { d.pipeline.demoToPilotProposalPct = v; })} suffix="%" step={1} max={100} />
          <Field label={t("প্রস্তাব থেকে paid pilot", "Proposal to paid pilot")} value={pl.pilotProposalToPaidPilotPct} onChange={(v) => update((d) => { d.pipeline.pilotProposalToPaidPilotPct = v; })} suffix="%" step={1} max={100} />
          <Field label={t("Pilot থেকে দরকষাকষি", "Pilot to negotiation")} value={pl.paidPilotToNegotiationPct} onChange={(v) => update((d) => { d.pipeline.paidPilotToNegotiationPct = v; })} suffix="%" step={1} max={100} />
          <Field label={t("দরকষাকষি থেকে contract", "Negotiation to contract")} value={pl.negotiationToContractPct} onChange={(v) => update((d) => { d.pipeline.negotiationToContractPct = v; })} suffix="%" step={1} max={100} />
          <Field label={t("Lead থেকে pilot-এর দেরি", "Lead to pilot lag")} value={pl.leadToPilotLagMonths} onChange={(v) => update((d) => { d.pipeline.leadToPilotLagMonths = Math.max(0, v); })} suffix="months" step={1} />
          <Field label={t("Pilot থেকে project-এর দেরি", "Pilot to project lag")} value={pl.pilotToProjectLagMonths} onChange={(v) => update((d) => { d.pipeline.pilotToProjectLagMonths = Math.max(0, v); })} suffix="months" step={1} />
          <Field label={t("Implementation-এর সময়", "Implementation duration")} value={pl.implementationMonths} onChange={(v) => update((d) => { d.pipeline.implementationMonths = Math.max(1, v); })} suffix="months" step={1} />
          {pl.leadsPerMonth.map((step, i) => (
            <Field
              key={i}
              label={t(`মাসে lead, মাস ${num(step.fromMonth)} থেকে`, `Leads a month, from month ${step.fromMonth}`)}
              value={step.leads}
              onChange={(v) => update((d) => { d.pipeline.leadsPerMonth[i].leads = Math.max(0, v); })}
              step={5}
            />
          ))}
        </Group>

        <Group title={t("পরিচালন খরচ", "Operating costs")}>
          <Field label={t("মাসে marketing", "Marketing a month")} value={o.marketingMonthly} onChange={(v) => update((d) => { d.opex.marketingMonthly = v; })} suffix="Tk" step={5000} />
          <Field label={t("মাসে যাতায়াত", "Travel a month")} value={o.travelMonthly} onChange={(v) => update((d) => { d.opex.travelMonthly = v; })} suffix="Tk" step={2000} />
          <Field label={t("Partner-দের তোলা টাকা, মোট", "Partner drawings, combined")} value={o.foundersDrawMonthly} onChange={(v) => update((d) => { d.opex.foundersDrawMonthly = v; })} suffix="Tk/mo" step={10000} />
          <Field label={t("টাকা তোলা শুরু কোন মাসে", "Drawings start in month")} value={o.foundersDrawStartMonth} onChange={(v) => update((d) => { d.opex.foundersDrawStartMonth = Math.max(1, v); })} step={1} />
          <Field label={t("একবারের setup খরচ", "One-off setup cost")} value={o.setupCostOneOff} onChange={(v) => update((d) => { d.opex.setupCostOneOff = v; })} suffix="Tk" step={5000} hint={t("নিবন্ধন, ট্রেড লাইসেন্স, BIN, branding, website", "Registration, trade licence, BIN, branding, website")} />
          {o.overhead.map((step, i) => (
            <Field
              key={i}
              label={t(`মাস ${num(step.fromMonth)} থেকে overhead`, `Overhead from month ${step.fromMonth}`)}
              value={step.amount}
              onChange={(v) => update((d) => { d.opex.overhead[i].amount = v; })}
              suffix="Tk/mo"
              step={5000}
            />
          ))}
        </Group>

        <Card>
          <h3 className="text-sm font-semibold mb-3">{t("নিয়োগ পরিকল্পনা", "Hiring plan")}</h3>
          <p className="dim text-xs mb-3 leading-relaxed">
            {t(
              "Billable লোক cost of sale; বাকি সবাই overhead। এই ভাগটাই P&L-এর gross margin-কে অর্থবহ করে তোলে।",
              "Billable people are a cost of sale; everyone else is an overhead. That split is what makes the gross margin on the P&L mean something.",
            )}
          </p>
          <DataTable
            maxHeight="auto"
            rows={o.hires}
            cols={[
              { key: "r", label: t("পদ", "Role"), get: (r) => r.role },
              { key: "s", label: t("মাসিক বেতন", "Monthly salary"), get: (r) => tk(r.monthlySalary) },
              { key: "m", label: t("শুরু", "Starts"), get: (r) => `${t("মাস", "Month")} ${num(r.startMonth)}` },
              { key: "b", label: t("Billable", "Billable"), get: (r) => (r.billable ? t("হ্যাঁ — cost of sale", "Yes — cost of sale") : t("না — overhead", "No — overhead")) },
            ]}
          />
          <div className="grid gap-3.5 sm:grid-cols-2 mt-4">
            {o.hires.map((hire, i) => (
              <Field
                key={i}
                label={t(`${hire.role} — শুরুর মাস`, `${hire.role} — start month`)}
                value={hire.startMonth}
                onChange={(v) => update((d) => { d.opex.hires[i].startMonth = Math.max(1, v); })}
                step={1}
              />
            ))}
          </div>
        </Card>

        <Group
          title={t("Tax", "Tax")}
          note={t("দুটো হারই কোম্পানির হিসাবরক্ষকের কাছে যাচাই করে নিন। এখানে এগুলো assumption, পরামর্শ নয়।", "Confirm both rates with the company's accountant. They are assumptions here, not advice.")}
        >
          <Field label={t("Corporate income tax", "Corporate income tax")} value={a.tax.corporateTaxRatePct} onChange={(v) => update((d) => { d.tax.corporateTaxRatePct = v; })} suffix="%" step={0.5} />
          <Field label={t("উৎসে কর কর্তন (TDS)", "Tax deducted at source")} value={a.tax.withholdingTaxPct} onChange={(v) => update((d) => { d.tax.withholdingTaxPct = v; })} suffix="%" step={0.5} hint={t("কর্পোরেট client কেটে রাখে, assessment-এ ফেরত আসে", "Held back by corporate clients, recovered at assessment")} />
          <Field label={t("কত মাস পরপর মেটানো", "Settlement frequency")} value={a.tax.taxSettlementEveryMonths} onChange={(v) => update((d) => { d.tax.taxSettlementEveryMonths = Math.max(1, v); })} suffix="months" step={1} />
        </Group>

        <Card>
          <h3 className="text-sm font-semibold mb-3">{t("এখনকার assumption গুলো নামান", "Export the current assumption set")}</h3>
          <Btn
            onClick={() =>
              downloadCsv(
                `assumptions-${a.scenarioId}.csv`,
                toCsv([{ json: JSON.stringify(a) }]),
              )
            }
          >
            {t("Assumption গুলো CSV-তে নামান", "Export assumptions as CSV")}
          </Btn>
          <p className="dim text-xs mt-3 leading-relaxed">
            {STATIC_BUILD ? (
              t(
                "এটা প্রকাশিত একটা স্থির সংস্করণ, তাই এখানে server নেই — পরিবর্তন এই browser-এ জমা থাকে। অন্য মেশিনে নিতে CSV নামিয়ে নিন। নিজে চালালে assumption গুলো SQLite-এ রাখা যায়; দেখুন docs/05-deployment.md।",
                "This is a published static build, so there is no server here — changes are kept in this browser. Use the CSV to move a set to another machine. Run it yourself and assumptions can be saved to SQLite; see docs/05-deployment.md.",
              )
            ) : (
              <>
                {t("Server-এ রাখলে পুরো working set একটা স্থানীয় SQLite file-এ লেখা হয়: ", "Saving to the server writes the whole working set to a local SQLite file at ")}
                <code>data/app.db</code>
                {t(". PostgreSQL-এ যাওয়ার পথ দেখুন ", ". See ")}
                <code>docs/05-deployment.md</code>
                {t("-এ।", " for the PostgreSQL migration path.")}
              </>
            )}
          </p>
        </Card>
      </div>
    </div>
  );
}
