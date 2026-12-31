"use client";

import { useState } from "react";
import { useStore } from "@/state/store";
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
  const { assumptions: a, update, reset, resetAll, projection, saveToServer, loadFromServer, theme, toggleTheme, dirty } = useStore();
  const [msg, setMsg] = useState<string>("");

  const h = a.hardware;
  const s = a.services;
  const pl = a.pipeline;
  const o = a.opex;

  return (
    <div>
      <SectionHeader
        title="Settings"
        subtitle={`Editing the ${a.scenarioLabel} scenario. Changes apply instantly across every page and are kept in this browser; use Save to the server to share them between machines.`}
        actions={
          <>
            <Btn onClick={toggleTheme}>{theme === "light" ? "Dark mode" : "Light mode"}</Btn>
            <Btn onClick={async () => setMsg(await saveToServer())}>Save to server</Btn>
            <Btn onClick={async () => setMsg(await loadFromServer())}>Load from server</Btn>
            <Btn onClick={reset}>Reset this scenario</Btn>
            <Btn onClick={resetAll}>Reset all</Btn>
          </>
        }
      />

      {msg && <Banner tone="info" title="Server">{msg}</Banner>}
      {dirty && (
        <Banner tone="warning" title="These assumptions have been changed from the shipped defaults.">
          Anything exported or printed from here reflects your edits, not the committed baseline.
          Use Reset all to return to the version in the repository.
        </Banner>
      )}

      <div className="space-y-3">
        <Card>
          <h3 className="text-sm font-semibold">The unconfirmed Tk {num(h.unitPrice)}</h3>
          <p className="dim text-xs mt-1 leading-relaxed">
            Everything downstream depends on which of these two the supplier meant. The model
            refuses to guess: pick one and the engine behaves accordingly.
          </p>
          <div className="flex gap-2 mt-3">
            <Btn
              variant={h.priceType === "cost" ? "solid" : "ghost"}
              onClick={() => update((d) => { d.hardware.priceType = "cost"; })}
            >
              It is OUR purchase cost
            </Btn>
            <Btn
              variant={h.priceType === "sell" ? "solid" : "ghost"}
              onClick={() => update((d) => { d.hardware.priceType = "sell"; })}
            >
              It is the CLIENT price
            </Btn>
          </div>
          <div className="mt-4">
            <DataTable
              maxHeight="auto"
              rows={[
                { k: "Landed cost per unit", v: tk(projection.hardwareEconomics.landedCostPerUnit), n: projection.hardwareEconomics.costIsDerived ? "Derived from the target margin — not confirmed" : "As entered" },
                { k: "Workstation price to client", v: tk(projection.hardwareEconomics.sellPricePerUnit), n: "" },
                { k: "Accessories to client", v: tk(projection.hardwareEconomics.accessoriesSell), n: "SSD upgrade and UPS" },
                { k: "Bundle price", v: tk(projection.hardwareEconomics.bundleSell), n: "What the hardware line is worth on the invoice" },
                { k: "Gross profit per deal", v: tk(projection.hardwareEconomics.grossProfitPerUnit), n: `${pct(projection.hardwareEconomics.grossMarginPct)} margin, ${pct(projection.hardwareEconomics.markupPct)} markup` },
              ]}
              cols={[
                { key: "k", label: "", get: (r) => r.k },
                { key: "v", label: "Value", get: (r) => r.v },
                { key: "n", label: "Note", get: (r) => r.n },
              ]}
            />
          </div>
        </Card>

        <Group title="Capital" note="Partner contributions are financing. They never appear as revenue.">
          <Field label="Total investment" value={a.totalInvestment} onChange={(v) => update((d) => { d.totalInvestment = v; })} suffix="Tk" step={50000} />
          <Field label="Projection length" value={a.projectionMonths} onChange={(v) => update((d) => { d.projectionMonths = Math.max(1, Math.min(120, v)); })} suffix="months" step={6} />
          {a.partners.map((p, i) => (
            <Field
              key={p.name + "c"}
              label={`${p.name} — cash in`}
              value={p.cashContribution}
              onChange={(v) => update((d) => { d.partners[i].cashContribution = v; })}
              suffix="Tk"
              step={50000}
            />
          ))}
          {a.partners.map((p, i) => (
            <Field
              key={p.name + "o"}
              label={`${p.name} — ownership`}
              value={p.ownershipPct}
              onChange={(v) => update((d) => { d.partners[i].ownershipPct = v; })}
              suffix="%"
              step={1}
            />
          ))}
        </Group>

        <Group title="Hardware" note="The levers that decide how much working capital the business needs.">
          <Field label="Unit price" value={h.unitPrice} onChange={(v) => update((d) => { d.hardware.unitPrice = v; })} suffix="Tk" step={10000} />
          <Field label="Import and logistics" value={h.importLogisticsPct} onChange={(v) => update((d) => { d.hardware.importLogisticsPct = v; })} suffix="%" step={0.5} />
          <Field label="Warranty reserve" value={h.warrantyReservePct} onChange={(v) => update((d) => { d.hardware.warrantyReservePct = v; })} suffix="%" step={0.5} hint="RMA travels abroad; this funds it" />
          <Field label="Target gross margin" value={h.targetGrossMarginPct} onChange={(v) => update((d) => { d.hardware.targetGrossMarginPct = v; })} suffix="%" step={0.5} max={95} />
          <Field label="SSD upgrade cost" value={h.ssdUpgradeCost} onChange={(v) => update((d) => { d.hardware.ssdUpgradeCost = v; })} suffix="Tk" step={1000} hint="1TB stock will not hold a model library" />
          <Field label="UPS cost" value={h.upsCost} onChange={(v) => update((d) => { d.hardware.upsCost = v; })} suffix="Tk" step={1000} />
          <Field label="Accessories margin" value={h.accessoriesGrossMarginPct} onChange={(v) => update((d) => { d.hardware.accessoriesGrossMarginPct = v; })} suffix="%" step={1} max={95} />
          <Field label="Stock lead time" value={h.inventoryLeadTimeMonths} onChange={(v) => update((d) => { d.hardware.inventoryLeadTimeMonths = Math.max(0, v); })} suffix="months" step={1} hint="Zero means ordering only against a cleared client advance" />
          <Field label="Client advance" value={h.clientPaymentTerms.onOrder} onChange={(v) => update((d) => { d.hardware.clientPaymentTerms.onOrder = v; d.hardware.clientPaymentTerms.onDelivery = Math.max(0, 100 - v - d.hardware.clientPaymentTerms.onAcceptance); })} suffix="%" step={5} hint="On delivery adjusts to keep the terms at 100%" />
          <label className="block">
            <span className="dim text-[0.7rem] font-semibold uppercase tracking-wider">Demo unit</span>
            <span className="mt-1 flex gap-2">
              <Btn variant={h.demoUnitPurchased ? "solid" : "ghost"} onClick={() => update((d) => { d.hardware.demoUnitPurchased = true; })}>Bought</Btn>
              <Btn variant={!h.demoUnitPurchased ? "solid" : "ghost"} onClick={() => update((d) => { d.hardware.demoUnitPurchased = false; })}>Consigned</Btn>
            </span>
            <span className="dim text-[0.68rem] mt-1 block leading-snug">
              Consignment keeps {tk(projection.hardwareEconomics.landedCostPerUnit + projection.hardwareEconomics.accessoriesCost)} in the bank in month 1.
            </span>
          </label>
        </Group>

        <Group title="Service pricing" note="The prices a client is actually asked to pay.">
          <Field label="Paid pilot" value={s.pilotPrice} onChange={(v) => update((d) => { d.services.pilotPrice = v; })} suffix="Tk" step={5000} />
          <Field label="Pilot effort" value={s.pilotEngineerDays} onChange={(v) => update((d) => { d.services.pilotEngineerDays = v; })} suffix="days" step={1} />
          <Field label="Implementation" value={s.implementationPrice} onChange={(v) => update((d) => { d.services.implementationPrice = v; })} suffix="Tk" step={25000} />
          <Field label="Implementation effort" value={s.implementationEngineerDays} onChange={(v) => update((d) => { d.services.implementationEngineerDays = v; })} suffix="days" step={1} />
          <Field label="Annual maintenance contract" value={s.amcAnnualPrice} onChange={(v) => update((d) => { d.services.amcAnnualPrice = v; })} suffix="Tk/yr" step={10000} />
          <Field label="AMC attach rate" value={s.amcAttachRatePct} onChange={(v) => update((d) => { d.services.amcAttachRatePct = v; })} suffix="%" step={5} max={100} />
          <Field label="Managed service" value={s.managedMonthlyPrice} onChange={(v) => update((d) => { d.services.managedMonthlyPrice = v; })} suffix="Tk/mo" step={2500} />
          <Field label="Managed attach rate" value={s.managedAttachRatePct} onChange={(v) => update((d) => { d.services.managedAttachRatePct = v; })} suffix="%" step={5} max={100} />
          <Field label="Training session" value={s.trainingSessionPrice} onChange={(v) => update((d) => { d.services.trainingSessionPrice = v; })} suffix="Tk" step={5000} />
          <Field label="Consulting day rate" value={s.consultingDayRate} onChange={(v) => update((d) => { d.services.consultingDayRate = v; })} suffix="Tk/day" step={2500} />
          <Field label="Consulting days a month" value={s.consultingBillableDaysPerMonth} onChange={(v) => update((d) => { d.services.consultingBillableDaysPerMonth = v; })} suffix="days" step={0.5} />
          <Field label="Billable days per engineer" value={s.billableDaysPerEngineerMonth} onChange={(v) => update((d) => { d.services.billableDaysPerEngineerMonth = v; })} suffix="days/mo" step={1} hint="16 of ~22 working days is realistic once meetings and admin are counted" />
          <Field label="Subcontract day rate" value={s.subcontractDayRate} onChange={(v) => update((d) => { d.services.subcontractDayRate = v; })} suffix="Tk/day" step={500} />
          <Field label="Direct cost per delivery day" value={s.internalEngineerDayCost} onChange={(v) => update((d) => { d.services.internalEngineerDayCost = v; })} suffix="Tk/day" step={100} hint="Non-salary only: travel, consumables, tooling" />
        </Group>

        <Group title="Sales funnel" note="These rates drive every revenue figure in the model.">
          <Field label="Lead to qualified" value={pl.leadToQualifiedPct} onChange={(v) => update((d) => { d.pipeline.leadToQualifiedPct = v; })} suffix="%" step={1} max={100} />
          <Field label="Qualified to meeting" value={pl.qualifiedToMeetingPct} onChange={(v) => update((d) => { d.pipeline.qualifiedToMeetingPct = v; })} suffix="%" step={1} max={100} />
          <Field label="Meeting to demo" value={pl.meetingToDemoPct} onChange={(v) => update((d) => { d.pipeline.meetingToDemoPct = v; })} suffix="%" step={1} max={100} />
          <Field label="Demo to pilot proposal" value={pl.demoToPilotProposalPct} onChange={(v) => update((d) => { d.pipeline.demoToPilotProposalPct = v; })} suffix="%" step={1} max={100} />
          <Field label="Proposal to paid pilot" value={pl.pilotProposalToPaidPilotPct} onChange={(v) => update((d) => { d.pipeline.pilotProposalToPaidPilotPct = v; })} suffix="%" step={1} max={100} />
          <Field label="Pilot to negotiation" value={pl.paidPilotToNegotiationPct} onChange={(v) => update((d) => { d.pipeline.paidPilotToNegotiationPct = v; })} suffix="%" step={1} max={100} />
          <Field label="Negotiation to contract" value={pl.negotiationToContractPct} onChange={(v) => update((d) => { d.pipeline.negotiationToContractPct = v; })} suffix="%" step={1} max={100} />
          <Field label="Lead to pilot lag" value={pl.leadToPilotLagMonths} onChange={(v) => update((d) => { d.pipeline.leadToPilotLagMonths = Math.max(0, v); })} suffix="months" step={1} />
          <Field label="Pilot to project lag" value={pl.pilotToProjectLagMonths} onChange={(v) => update((d) => { d.pipeline.pilotToProjectLagMonths = Math.max(0, v); })} suffix="months" step={1} />
          <Field label="Implementation duration" value={pl.implementationMonths} onChange={(v) => update((d) => { d.pipeline.implementationMonths = Math.max(1, v); })} suffix="months" step={1} />
          {pl.leadsPerMonth.map((step, i) => (
            <Field
              key={i}
              label={`Leads a month, from month ${step.fromMonth}`}
              value={step.leads}
              onChange={(v) => update((d) => { d.pipeline.leadsPerMonth[i].leads = Math.max(0, v); })}
              step={5}
            />
          ))}
        </Group>

        <Group title="Operating costs">
          <Field label="Marketing a month" value={o.marketingMonthly} onChange={(v) => update((d) => { d.opex.marketingMonthly = v; })} suffix="Tk" step={5000} />
          <Field label="Travel a month" value={o.travelMonthly} onChange={(v) => update((d) => { d.opex.travelMonthly = v; })} suffix="Tk" step={2000} />
          <Field label="Partner drawings, combined" value={o.foundersDrawMonthly} onChange={(v) => update((d) => { d.opex.foundersDrawMonthly = v; })} suffix="Tk/mo" step={10000} />
          <Field label="Drawings start in month" value={o.foundersDrawStartMonth} onChange={(v) => update((d) => { d.opex.foundersDrawStartMonth = Math.max(1, v); })} step={1} />
          <Field label="One-off setup cost" value={o.setupCostOneOff} onChange={(v) => update((d) => { d.opex.setupCostOneOff = v; })} suffix="Tk" step={5000} hint="Registration, trade licence, BIN, branding, website" />
          {o.overhead.map((step, i) => (
            <Field
              key={i}
              label={`Overhead from month ${step.fromMonth}`}
              value={step.amount}
              onChange={(v) => update((d) => { d.opex.overhead[i].amount = v; })}
              suffix="Tk/mo"
              step={5000}
            />
          ))}
        </Group>

        <Card>
          <h3 className="text-sm font-semibold mb-3">Hiring plan</h3>
          <p className="dim text-xs mb-3 leading-relaxed">
            Billable people are a cost of sale; everyone else is an overhead. That split is what
            makes the gross margin on the P&amp;L mean something.
          </p>
          <DataTable
            maxHeight="auto"
            rows={o.hires}
            cols={[
              { key: "r", label: "Role", get: (r) => r.role },
              { key: "s", label: "Monthly salary", get: (r) => tk(r.monthlySalary) },
              { key: "m", label: "Starts", get: (r) => `Month ${r.startMonth}` },
              { key: "b", label: "Billable", get: (r) => (r.billable ? "Yes — cost of sale" : "No — overhead") },
            ]}
          />
          <div className="grid gap-3.5 sm:grid-cols-2 mt-4">
            {o.hires.map((hire, i) => (
              <Field
                key={i}
                label={`${hire.role} — start month`}
                value={hire.startMonth}
                onChange={(v) => update((d) => { d.opex.hires[i].startMonth = Math.max(1, v); })}
                step={1}
              />
            ))}
          </div>
        </Card>

        <Group title="Tax" note="Confirm both rates with the company's accountant. They are assumptions here, not advice.">
          <Field label="Corporate income tax" value={a.tax.corporateTaxRatePct} onChange={(v) => update((d) => { d.tax.corporateTaxRatePct = v; })} suffix="%" step={0.5} />
          <Field label="Tax deducted at source" value={a.tax.withholdingTaxPct} onChange={(v) => update((d) => { d.tax.withholdingTaxPct = v; })} suffix="%" step={0.5} hint="Held back by corporate clients, recovered at assessment" />
          <Field label="Settlement frequency" value={a.tax.taxSettlementEveryMonths} onChange={(v) => update((d) => { d.tax.taxSettlementEveryMonths = Math.max(1, v); })} suffix="months" step={1} />
        </Group>

        <Card>
          <h3 className="text-sm font-semibold mb-3">Export the current assumption set</h3>
          <Btn
            onClick={() =>
              downloadCsv(
                `assumptions-${a.scenarioId}.csv`,
                toCsv([{ json: JSON.stringify(a) }]),
              )
            }
          >
            Export assumptions as CSV
          </Btn>
          <p className="dim text-xs mt-3 leading-relaxed">
            Saving to the server writes the whole working set to a local SQLite file at{" "}
            <code>data/app.db</code>. See <code>docs/05-deployment.md</code> for the PostgreSQL
            migration path.
          </p>
        </Card>
      </div>
    </div>
  );
}
