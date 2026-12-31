"use client";

import { useStore } from "@/state/store";
import { Banner, Card, DataTable, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { ChartFrame, Lines, SERIES } from "@/components/charts";
import { monthLabel, num, pct, tk } from "@/lib/format";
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
      label: r.label,
      cumulativeProfit: runningProfit,
      cumulativeCash: r.cumulativeOperatingCash,
      capital,
    });
  }
  return out;
}

export default function RoiBreakeven() {
  const { projection: p } = useStore();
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
        title="ROI & Break-even"
        subtitle="Three different questions that get asked as if they were one: when does a month stop losing money, when does the business stop being behind overall, and when have the partners got their money back."
      />

      <KpiGrid>
        <Kpi
          label="Operating break-even"
          value={monthLabel(s.operatingBreakEvenMonth)}
          tone={s.operatingBreakEvenMonth === null ? "critical" : "good"}
          sub="First month EBITDA is positive"
        />
        <Kpi
          label="Cumulative profit break-even"
          value={monthLabel(s.cumulativeProfitBreakEvenMonth)}
          tone={s.cumulativeProfitBreakEvenMonth === null ? "warning" : "good"}
          sub="Month the losses to date are wiped out"
        />
        <Kpi
          label="Investment payback"
          value={monthLabel(s.investmentPaybackMonth)}
          tone={s.investmentPaybackMonth === null ? "critical" : "good"}
          sub={`Business has generated ${tk(a.totalInvestment)} in cash of its own`}
        />
        <Kpi
          label="Return on investment"
          value={pct(s.roiPct, 0)}
          tone={s.roiPct > 0 ? "good" : "critical"}
          sub={`${tk(s.netProfitTotal)} of net profit on ${tk(a.totalInvestment)} invested, over 36 months`}
        />
      </KpiGrid>

      <Banner tone="info" title="Why there are three numbers and not one.">
        A month can be EBITDA positive while the company is still deeply behind, because the early
        losses have not been repaid. And the company can be cumulatively profitable on paper while
        the bank account has not yet returned the partners&apos; capital, because profit and cash
        move at different speeds. Quoting only the friendliest of the three is how business plans
        mislead the people who wrote them.
      </Banner>

      <div className="mt-3">
        <ChartFrame
          title="Cumulative profit and cumulative cash against the capital invested"
          note="The flat line is the Tk 10,00,000. Payback is where the cash curve crosses it."
          height={320}
          tableView={
            <DataTable
              rows={curve}
              cols={[
                { key: "m", label: "Month", get: (r) => r.label },
                { key: "p", label: "Cumulative profit", get: (r) => tk(r.cumulativeProfit), negative: (r) => r.cumulativeProfit < 0 },
                { key: "c", label: "Cumulative cash", get: (r) => tk(r.cumulativeCash), negative: (r) => r.cumulativeCash < 0 },
              ]}
            />
          }
        >
          <Lines
            data={curve}
            zeroLine
            series={[
              { key: "cumulativeProfit", name: "Cumulative net profit", colour: SERIES[0] },
              { key: "cumulativeCash", name: "Cumulative cash from the business", colour: SERIES[2] },
              { key: "capital", name: "Capital invested", colour: SERIES[4] },
            ]}
          />
        </ChartFrame>
      </div>

      <div className="grid gap-3 lg:grid-cols-2 mt-3">
        <Card>
          <h3 className="text-sm font-semibold mb-3">Partner profit distribution over 36 months</h3>
          <DataTable
            rows={distribution}
            maxHeight="auto"
            cols={[
              { key: "n", label: "Partner", get: (r) => r.name },
              { key: "o", label: "Ownership", get: (r) => pct(r.ownershipPct, 0) },
              { key: "c", label: "Capital in", get: (r) => tk(r.contributed) },
              { key: "s", label: "Share of net profit", get: (r) => tk(r.share), negative: (r) => r.share < 0 },
              { key: "m", label: "Multiple on capital", get: (r) => `${num(r.multiple, 2)}x` },
            ]}
          />
          <p className="dim text-xs mt-3 leading-relaxed">
            Distribution follows ownership, not effort. If the two partners contribute very
            different amounts of working time, that belongs in salary or a drawing, settled before
            profit is split — not argued about in year two.
          </p>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold mb-3">What has to be true</h3>
          <ul className="muted text-sm space-y-2.5 list-disc pl-5 leading-relaxed">
            <li>
              <strong>{num(s.projectsWon, 1)} projects</strong> close over 36 months. At fewer than
              roughly four a year the fixed cost base is not covered and payback never arrives.
            </li>
            <li>
              Clients accept an implementation fee of{" "}
              <strong>{tk(a.services.implementationPrice)}</strong> on top of the hardware. This is
              the least tested assumption in the model and the one that decides whether this is a
              solutions business or a box-shifting business.
            </li>
            <li>
              <strong>{pct(a.services.amcAttachRatePct, 0)}</strong> of projects buy annual support
              and renew once. Recurring revenue is what turns the third year from hard work into a
              business with a value.
            </li>
            <li>
              The Tk {num(a.hardware.unitPrice)} figure is{" "}
              {p.hardwareEconomics.costIsDerived ? "the client price, so the cost is a guess" : "our landed cost"}.
              Everything on this page moves if that is wrong.
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
