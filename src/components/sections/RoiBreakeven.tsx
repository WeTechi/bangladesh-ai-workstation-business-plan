"use client";

import { useStore } from "@/state/store";
import { Banner, Card, DataTable, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { ChartFrame, Lines, SERIES } from "@/components/charts";
import { monthLabel, num, pct, rowLabel, tk } from "@/lib/format";
import type { MonthRow } from "@/lib/types";

/**
 * Running totals, built outside the component so nothing is reassigned during
 * render. Cumulative profit is accrual; cumulative cash is what the business
 * has actually generated, excluding the partners' capital.
 */
function buildCurve(rows: MonthRow[], capital: number) {
  const out: { label: string; cumulativeProfit: number; cumulativeCash: number; capital: number }[] = [];
  let runningProfit = 0;
  for (const r of rows) {
    runningProfit += r.netProfit;
    out.push({
      label: rowLabel(r.label),
      cumulativeProfit: runningProfit,
      cumulativeCash: r.cumulativeOperatingCash,
      capital,
    });
  }
  return out;
}

export default function RoiBreakeven() {
  const { projection: p, t } = useStore();
  const s = p.summary;
  const a = p.assumptions;

  const curve = buildCurve(p.rows, a.totalInvestment);

  const distribution = a.partners.map((x) => ({
    name: x.name,
    ownershipPct: x.ownershipPct,
    contributed: x.cashContribution,
    share: (s.netProfitTotal * x.ownershipPct) / 100,
    multiple: x.cashContribution > 0 ? (s.netProfitTotal * x.ownershipPct) / 100 / x.cashContribution : 0,
  }));

  return (
    <div>
      <SectionHeader
        title={t("ROI ও Break-even", "ROI & Break-even")}
        subtitle={t(
          "তিনটা আলাদা প্রশ্ন, যেগুলো সবাই একটা প্রশ্ন ভেবে জিজ্ঞেস করে: কোন মাস থেকে মাসে আর লোকসান হয় না, কবে থেকে ব্যবসা সব মিলিয়ে আর পিছিয়ে থাকে না, আর partner-রা কবে নিজেদের টাকা ফেরত পান।",
          "Three different questions that get asked as if they were one: when does a month stop losing money, when does the business stop being behind overall, and when have the partners got their money back.",
        )}
      />

      <KpiGrid>
        <Kpi
          label={t("Operating break-even", "Operating break-even")}
          value={monthLabel(s.operatingBreakEvenMonth)}
          tone={s.operatingBreakEvenMonth === null ? "critical" : "good"}
          sub={t("প্রথম যে মাসে EBITDA positive", "First month EBITDA is positive")}
        />
        <Kpi
          label={t("জমা লাভে break-even", "Cumulative profit break-even")}
          value={monthLabel(s.cumulativeProfitBreakEvenMonth)}
          tone={s.cumulativeProfitBreakEvenMonth === null ? "warning" : "good"}
          sub={t("যে মাসে আগের সব লোকসান মুছে যায়", "Month the losses to date are wiped out")}
        />
        <Kpi
          label={t("বিনিয়োগ ফেরত", "Investment payback")}
          value={monthLabel(s.investmentPaybackMonth)}
          tone={s.investmentPaybackMonth === null ? "critical" : "good"}
          sub={t(
            `ব্যবসা নিজে ${tk(a.totalInvestment)} cash তৈরি করে ফেলেছে`,
            `Business has generated ${tk(a.totalInvestment)} in cash of its own`,
          )}
        />
        <Kpi
          label={t("বিনিয়োগের উপর ফেরত (ROI)", "Return on investment")}
          value={pct(s.roiPct, 0)}
          tone={s.roiPct > 0 ? "good" : "critical"}
          sub={t(
            `৩৬ মাসে ${tk(a.totalInvestment)} বিনিয়োগে ${tk(s.netProfitTotal)} নিট মুনাফা`,
            `${tk(s.netProfitTotal)} of net profit on ${tk(a.totalInvestment)} invested, over 36 months`,
          )}
        />
      </KpiGrid>

      <Banner
        tone="info"
        title={t("কেন তিনটা সংখ্যা, একটা নয়।", "Why there are three numbers and not one.")}
      >
        {t(
          "একটা মাসে EBITDA positive হতে পারে অথচ কোম্পানি তখনো অনেক পিছিয়ে, কারণ শুরুর লোকসানগুলো তখনো শোধ হয়নি। আবার কাগজে-কলমে জমা লাভ হয়ে যেতে পারে অথচ ব্যাংক থেকে partner-দের capital তখনো ফেরত আসেনি, কারণ লাভ আর নগদ এক গতিতে চলে না। তিনটার মধ্যে শুধু সবচেয়ে সুবিধাজনকটা বললে business plan নিজের লেখককেই ভুল বোঝায়।",
          "A month can be EBITDA positive while the company is still deeply behind, because the early losses have not been repaid. And the company can be cumulatively profitable on paper while the bank account has not yet returned the partners' capital, because profit and cash move at different speeds. Quoting only the friendliest of the three is how business plans mislead the people who wrote them.",
        )}
      </Banner>

      <div className="mt-3">
        <ChartFrame
          title={t(
            "জমা লাভ ও জমা cash, বিনিয়োগ করা টাকার সাপেক্ষে",
            "Cumulative profit and cumulative cash against the capital invested",
          )}
          note={t(
            `সোজা লাইনটা ${tk(p.assumptions.totalInvestment)}। Cash-এর রেখা যেখানে ওটা পেরোয়, সেখানেই payback।`,
            `The flat line is the ${tk(p.assumptions.totalInvestment)}. Payback is where the cash curve crosses it.`,
          )}
          height={320}
          tableView={
            <DataTable
              rows={curve}
              cols={[
                { key: "m", label: "Month", get: (r) => r.label },
                { key: "p", label: t("জমা লাভ", "Cumulative profit"), get: (r) => tk(r.cumulativeProfit), negative: (r) => r.cumulativeProfit < 0 },
                { key: "c", label: t("জমা cash", "Cumulative cash"), get: (r) => tk(r.cumulativeCash), negative: (r) => r.cumulativeCash < 0 },
              ]}
            />
          }
        >
          <Lines
            data={curve}
            zeroLine
            series={[
              { key: "cumulativeProfit", name: t("জমা নিট মুনাফা", "Cumulative net profit"), colour: SERIES[0] },
              { key: "cumulativeCash", name: t("ব্যবসা থেকে জমা cash", "Cumulative cash from the business"), colour: SERIES[2] },
              { key: "capital", name: t("বিনিয়োগ করা টাকা", "Capital invested"), colour: SERIES[4] },
            ]}
          />
        </ChartFrame>
      </div>

      <div className="grid gap-3 lg:grid-cols-2 mt-3">
        <Card>
          <h3 className="text-sm font-semibold mb-3">
            {t("৩৬ মাসে partner-দের মুনাফা ভাগ", "Partner profit distribution over 36 months")}
          </h3>
          <DataTable
            rows={distribution}
            maxHeight="auto"
            cols={[
              { key: "n", label: t("Partner", "Partner"), get: (r) => r.name },
              { key: "o", label: t("মালিকানা", "Ownership"), get: (r) => pct(r.ownershipPct, 0) },
              { key: "c", label: t("দেওয়া টাকা", "Capital in"), get: (r) => tk(r.contributed) },
              { key: "s", label: t("নিট মুনাফার ভাগ", "Share of net profit"), get: (r) => tk(r.share), negative: (r) => r.share < 0 },
              { key: "m", label: t("টাকার কত গুণ", "Multiple on capital"), get: (r) => `${num(r.multiple, 2)}x` },
            ]}
          />
          <p className="dim text-xs mt-3 leading-relaxed">
            {t(
              "ভাগ হয় মালিকানা অনুযায়ী, পরিশ্রম অনুযায়ী নয়। দুই partner যদি খুব আলাদা পরিমাণ সময় দেন, সেটার হিসাব বেতনে বা drawing-এ মেটাতে হবে — লাভ ভাগ করার আগেই, দ্বিতীয় বছরে ঝগড়া করে নয়।",
              "Distribution follows ownership, not effort. If the two partners contribute very different amounts of working time, that belongs in salary or a drawing, settled before profit is split — not argued about in year two.",
            )}
          </p>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold mb-3">
            {t("যা যা সত্যি হতে হবে", "What has to be true")}
          </h3>
          <ul className="muted text-sm space-y-2.5 list-disc pl-5 leading-relaxed">
            <li>
              <strong>{t(`${num(s.projectsWon, 1)}টি project`, `${num(s.projectsWon, 1)} projects`)}</strong>{" "}
              {t(
                "৩৬ মাসে শেষ হতে হবে। বছরে মোটামুটি চারটার কম হলে fixed খরচই উঠবে না, আর payback কখনো আসবে না।",
                "close over 36 months. At fewer than roughly four a year the fixed cost base is not covered and payback never arrives.",
              )}
            </li>
            <li>
              {t("Client hardware-এর উপরে ", "Clients accept an implementation fee of ")}
              <strong>{tk(a.services.implementationPrice)}</strong>
              {t(
                " implementation fee দিতে রাজি হবে। Model-এর সবচেয়ে কম যাচাই করা assumption এটাই, আর এটাই ঠিক করে দেয় এটা solutions ব্যবসা না শুধু বাক্স বেচার ব্যবসা।",
                " on top of the hardware. This is the least tested assumption in the model and the one that decides whether this is a solutions business or a box-shifting business.",
              )}
            </li>
            <li>
              <strong>{pct(a.services.amcAttachRatePct, 0)}</strong>
              {t(
                " project বার্ষিক support নেবে এবং একবার renew করবে। এই recurring revenue-ই তৃতীয় বছরটাকে নিছক পরিশ্রম থেকে দামি একটা ব্যবসায় বদলে দেয়।",
                " of projects buy annual support and renew once. Recurring revenue is what turns the third year from hard work into a business with a value.",
              )}
            </li>
            <li>
              {t(`${tk(a.hardware.unitPrice)} সংখ্যাটা `, `The ${tk(a.hardware.unitPrice)} figure is `)}
              {p.hardwareEconomics.costIsDerived
                ? t("client-এর দাম, তাই আমাদের cost একটা অনুমান", "the client price, so the cost is a guess")
                : t("আমাদের নিজের landed cost", "our landed cost")}
              {t(
                "। এটা ভুল হলে এই pages-এর সবকিছু নড়ে যাবে।",
                ". Everything on this page moves if that is wrong.",
              )}
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
