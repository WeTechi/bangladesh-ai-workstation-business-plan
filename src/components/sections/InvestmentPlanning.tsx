"use client";

import { useMemo } from "react";
import { useStore } from "@/state/store";
import { TERM } from "@/lib/i18n";
import { Banner, Card, DataTable, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { ChartFrame, Lines, SERIES } from "@/components/charts";
import { monthShort, num, pct, rowLabel, tk } from "@/lib/format";
import { capitalAllocation } from "@/lib/finance/metrics";
import { project } from "@/lib/finance/engine";
import type { Assumptions } from "@/lib/types";

/**
 * Each lever is applied to a clone of the live assumptions and the model is
 * re-run, so the saving shown is measured rather than estimated.
 */
const LEVERS: { name: string; nameBn: string; detail: string; detailBn: string; apply: (a: Assumptions) => void }[] = [
  {
    name: "Take the demo unit on consignment",
    nameBn: "Demo unit consignment-এ নিন",
    detail:
      "Partner 2 keeps ownership of the demo workstation; the company uses it for pilots and buys it only once it has been sold into a client. No cash leaves in month 1.",
    detailBn:
      "Demo workstation-টার মালিকানা Partner 2-এর কাছেই থাকবে; কোম্পানি ওটা pilot-এ ব্যবহার করবে আর কিনবে কেবল যখন সেটা কোনো client-এর কাছে বিক্রি হয়ে যাবে। প্রথম মাসে এক টাকাও বের হয় না।",
    apply: (a) => {
      a.hardware.demoUnitPurchased = false;
    },
  },
  {
    name: "Order back-to-back against the client advance",
    nameBn: "Client-এর advance আসার পরেই order করুন",
    detail:
      "Never place a supplier order until the client's advance has cleared. Lead time drops to zero in cash terms, because the client funds the stock.",
    detailBn:
      "Client-এর advance ব্যাংকে না ঢোকা পর্যন্ত supplier-কে order দেবেন না। তাতে cash-এর হিসাবে lead time শূন্য হয়ে যায়, কারণ stock-এর টাকাটা client-ই দিচ্ছে।",
    apply: (a) => {
      a.hardware.inventoryLeadTimeMonths = 0;
    },
  },
  {
    name: "Raise the client advance to 60%",
    nameBn: "Client advance ৬০% করুন",
    detail: "60% on order, 30% on delivery, 10% on acceptance instead of 50/40/10.",
    detailBn: "৫০/৪০/১০-এর বদলে order-এ ৬০%, delivery-তে ৩০%, acceptance-এ ১০%।",
    apply: (a) => {
      a.hardware.clientPaymentTerms = { onOrder: 60, onDelivery: 30, onAcceptance: 10 };
    },
  },
  {
    name: "Defer the partners' drawings to month 19",
    nameBn: "Partner-দের টাকা তোলা ১৯ মাস পর্যন্ত পেছান",
    detail:
      "Both partners live on their existing income until the business is reliably EBITDA positive.",
    detailBn:
      "ব্যবসা নিশ্চিতভাবে EBITDA positive না হওয়া পর্যন্ত দুই partner নিজেদের চলতি আয়ে চলবেন।",
    apply: (a) => {
      a.opex.foundersDrawStartMonth = 19;
    },
  },
];

export default function InvestmentPlanning() {
  const { projection: p, assumptions, t } = useStore();
  const s = p.summary;
  const alloc = capitalAllocation(p);

  const levers = useMemo(() => {
    const base = p.summary;
    const rows = LEVERS.map((l) => {
      const a = structuredClone(assumptions);
      l.apply(a);
      const r = project(a).summary;
      return {
        name: l.name,
        nameBn: l.nameBn,
        detail: l.detail,
        detailBn: l.detailBn,
        trough: r.lowestCash,
        gap: r.additionalFundingRequired,
        delta: r.lowestCash - base.lowestCash,
        payback: r.investmentPaybackMonth,
      };
    });
    const all = structuredClone(assumptions);
    LEVERS.forEach((l) => l.apply(all));
    const combined = project(all).summary;
    return {
      rows,
      combined: {
        name: "All four together",
        nameBn: "চারটাই একসাথে",
        detail: "The recommended opening configuration.",
        detailBn: "শুরু করার জন্য এটাই সুপারিশ।",
        trough: combined.lowestCash,
        gap: combined.additionalFundingRequired,
        delta: combined.lowestCash - base.lowestCash,
        payback: combined.investmentPaybackMonth,
      },
    };
  }, [assumptions, p.summary]);

  const cashCurve = p.rows.map((r) => ({ label: rowLabel(r.label), closing: r.closingCash }));
  const committed = alloc.filter((a) => a.label !== "Unallocated working capital");
  const totalCommitted = committed.reduce((x, a) => x + a.amount, 0);

  return (
    <div>
      <SectionHeader
        title={t("বিনিয়োগ পরিকল্পনা", "Investment Planning")}
        subtitle={t(
          `${tk(assumptions.totalInvestment)} কোথায় কীভাবে খাটছে, আর সেটা যথেষ্ট হতে হলে কী কী বদলাতে হবে।`,
          `How the ${tk(assumptions.totalInvestment)} is deployed, and what has to change for it to be enough.`,
        )}
      />

      <KpiGrid>
        <Kpi
          label={t("মোট বিনিয়োগ", "Total investment")}
          value={tk(assumptions.totalInvestment)}
          sub={t(
            `${num(assumptions.partners.length)} জন partner, ${assumptions.partners.map((x) => pct(x.ownershipPct, 0)).join(" / ")}`,
            `${assumptions.partners.length} partners, ${assumptions.partners.map((x) => pct(x.ownershipPct, 0)).join(" / ")}`,
          )}
        />
        <Kpi
          label={t("মাস ১–৬-এ বরাদ্দ", "Committed in months 1–6")}
          value={tk(totalCommitted)}
          tone={totalCommitted > assumptions.totalInvestment ? "critical" : "neutral"}
          sub={`${pct((totalCommitted / assumptions.totalInvestment) * 100, 0)} of the capital`}
        />
        <Kpi
          label={t("অবরাদ্দ working capital", "Unallocated working capital")}
          value={tk(assumptions.totalInvestment - totalCommitted)}
          tone={assumptions.totalInvestment - totalCommitted < 0 ? "critical" : "warning"}
          sub={t("দেরিতে পেমেন্ট আর অপ্রত্যাশিত খরচের জন্য রাখা", "The buffer for late payment and surprises")}
        />
        <Kpi
          label={t("শুরুর খরচে runway", "Runway on opening burn")}
          value={`${num(s.monthsOfRunwayAtStart, 1)} months`}
          sub={t("Capital ভাগ মাস ১–৩-এর গড় পরিচালন খরচ", "Capital divided by the average operating cost of months 1–3")}
        />
      </KpiGrid>

      <div className="grid gap-3 lg:grid-cols-2 mt-3">
        <Card>
          <h3 className="text-sm font-semibold mb-3">Capital allocation, months 1–6</h3>
          <DataTable
            rows={alloc}
            maxHeight="auto"
            cols={[
              { key: "l", label: t("টাকা কোন খাতে", "Use of funds"), get: (r) => r.label },
              { key: "a", label: t("পরিমাণ", "Amount"), get: (r) => tk(r.amount), negative: (r) => r.amount < 0 },
              { key: "n", label: "Note", get: (r) => r.note },
            ]}
          />
        </Card>

        <Card>
          <h3 className="text-sm font-semibold mb-3">Partner contributions</h3>
          <DataTable
            rows={assumptions.partners}
            maxHeight="auto"
            cols={[
              { key: "n", label: t("Partner", "Partner"), get: (r) => r.name },
              { key: "o", label: t("মালিকানা", "Ownership"), get: (r) => pct(r.ownershipPct, 0) },
              { key: "c", label: t("দেওয়া টাকা", "Cash in"), get: (r) => tk(r.cashContribution) },
            ]}
          />
          <p className="dim text-xs mt-3 leading-relaxed">
            {t(
              "এই টাকা financing, আয় নয়। এটা কখনো revenue লাইনে আসে না, আর ROI pages-এর payback হিসাব দেখে ব্যবসা এই টাকাটা নগদে ফেরত দিতে পেরেছে কিনা।",
              "This money is financing, not income. It never appears in the revenue line, and the payback test on the ROI page asks whether the business has handed it back in cash.",
            )}
          </p>
          <div className="mt-3 text-xs muted leading-relaxed">
            {assumptions.partners.map((x) => (
              <div key={x.name} className="mb-1.5">
                <span className="font-semibold">{x.name}</span> — {x.role}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Banner
        tone={levers.combined.gap === 0 ? "good" : "warning"}
        title={
          levers.combined.gap === 0
            ? t(
                `চারটা পরিবর্তনেই ${tk(assumptions.totalInvestment)} যথেষ্ট হয়ে যায়, বাড়তি এক টাকাও লাগে না।`,
                `Four changes make the ${tk(assumptions.totalInvestment)} sufficient, with no extra capital.`,
              )
            : t(
                "চারটা পরিবর্তনের পরেও plan-এ আরও টাকা লাগবে।",
                "Even with all four changes the plan still needs more capital.",
              )
        }
      >
        {t(
          `নিচের চারটা lever একসাথে প্রয়োগ করলে সর্বনিম্ন cash balance ${tk(s.lowestCash)} থেকে উঠে ${tk(levers.combined.trough)} হয়`,
          `Applying all four levers below moves the lowest cash balance from ${tk(s.lowestCash)} to ${tk(levers.combined.trough)}`,
        )}
        {levers.combined.payback !== null &&
          t(
            `, আর payback এগিয়ে আসে মাস ${num(levers.combined.payback)}-এ`,
            ` and brings payback forward to month ${num(levers.combined.payback)}`,
          )}
        {t(
          "। এগুলোর কোনোটাতেই খরচ নেই — এগুলো মালিকানা, order দেওয়ার সময় আর timing নিয়ে সিদ্ধান্ত।",
          ". None of them costs anything; they are decisions about ownership, ordering and timing.",
        )}
      </Banner>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">Cash levers, each measured on its own</h3>
        <DataTable
          rows={[...levers.rows, levers.combined]}
          maxHeight="auto"
          cols={[
            { key: "n", label: t("পরিবর্তন", "Change"), get: (r) => t(r.nameBn, r.name) },
            { key: "t", label: t("সর্বনিম্ন cash", "Lowest cash"), get: (r) => tk(r.trough), negative: (r) => r.trough < 0 },
            { key: "d", label: t("উন্নতি", "Improvement"), get: (r) => (r.delta > 0 ? `+${tk(r.delta)}` : tk(r.delta)) },
            { key: "g", label: t("এখনো ঘাটতি", "Still short by"), get: (r) => (r.gap > 0 ? tk(r.gap) : t("কিছু না", "Nothing")), negative: (r) => r.gap > 0 },
            { key: "p", label: t("ফেরত", "Payback"), get: (r) => monthShort(r.payback, t(TERM.never.bn, TERM.never.en)) },
          ]}
        />
        <div className="mt-4 space-y-2.5">
          {LEVERS.map((l) => (
            <div key={l.name} className="text-xs leading-relaxed">
              <span className="font-semibold">{l.name}.</span>{" "}
              <span className="muted">{l.detail}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-3">
        <ChartFrame
          title={t("৩৬ মাসে cash balance", "Cash balance across 36 months")}
          note={t(
            "শূন্য রেখার নিচে যা কিছু, সেই মাসে কোম্পানি তার বিল দিতে পারবে না।",
            "Anything below the zero line is a month the company cannot pay its bills.",
          )}
          tableView={
            <DataTable
              rows={p.rows}
              cols={[
                { key: "m", label: t(TERM.month.bn, TERM.month.en), get: (r) => rowLabel(r.label) },
                { key: "o", label: t("শুরুতে", "Opening"), get: (r) => tk(r.openingCash), negative: (r) => r.openingCash < 0 },
                { key: "n", label: "Net", get: (r) => tk(r.netCashFlow), negative: (r) => r.netCashFlow < 0 },
                { key: "c", label: t("মাস শেষে", "Closing"), get: (r) => tk(r.closingCash), negative: (r) => r.closingCash < 0 },
              ]}
            />
          }
        >
          <Lines
            data={cashCurve}
            zeroLine
            series={[{ key: "closing", name: t("মাস শেষে cash", "Closing cash"), colour: SERIES[0] }]}
          />
        </ChartFrame>
      </div>
    </div>
  );
}
