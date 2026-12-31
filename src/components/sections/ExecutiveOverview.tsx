"use client";

import { useStore } from "@/state/store";
import { Banner, Card, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { AreaTrend, ChartFrame, GroupedBars, SERIES } from "@/components/charts";
import { DataTable } from "@/components/ui";
import { monthLabel, monthShort, num, pct, rowLabel, tk, tkShort, yearLabel } from "@/lib/format";
import { warningText } from "@/lib/warnings";
import { averageDealValue, customerAcquisitionCost, lifetimeValue } from "@/lib/finance/metrics";
import { SCENARIO_LABEL, TERM } from "@/lib/i18n";
import type { ScenarioId } from "@/lib/types";

export default function ExecutiveOverview() {
  const { projection: p, allProjections, lang, t } = useStore();
  const s = p.summary;

  const yearly = s.revenueByYear.map((rev, i) => ({
    label: yearLabel(i + 1),
    revenue: rev,
    grossProfit: s.grossProfitByYear[i],
    ebitda: s.ebitdaByYear[i],
    netProfit: s.netProfitByYear[i],
  }));

  const trend = p.rows.map((r) => ({
    label: rowLabel(r.label),
    revenue: r.revenueTotal,
  }));

  const ids: ScenarioId[] = ["conservative", "base", "optimistic"];
  const compare = ids.map((id) => {
    const q = allProjections[id].summary;
    return {
      id,
      label: t(SCENARIO_LABEL[id].bn, SCENARIO_LABEL[id].en),
      revenue: q.revenueTotal,
      net: q.netProfitTotal,
      payback: q.investmentPaybackMonth,
      trough: q.lowestCash,
      gap: q.additionalFundingRequired,
      projects: q.projectsWon,
    };
  });

  const solvent = s.additionalFundingRequired === 0;

  return (
    <div>
      <SectionHeader
        title={t("এক নজরে", "Executive Overview")}
        subtitle={t(
          `${t(SCENARIO_LABEL[p.assumptions.scenarioId].bn, "")} scenario, জানুয়ারি ${num(p.assumptions.startYear)} থেকে ৩৬ মাস। এই pages-এর প্রতিটি সংখ্যা Settings-এর assumption থেকে হিসাব করা — একটা বদলালেই পুরো model বদলে যায়।`,
          `${s.scenarioLabel} scenario, 36 months from January ${p.assumptions.startYear}. Every figure on this page is computed from the assumptions in Settings — change one and the whole model moves.`,
        )}
      />

      {!solvent && (
        <Banner
          tone="critical"
          title={t(
            "ব্যবসা দাঁড়ানোর আগেই এই plan-এ টাকা ফুরিয়ে যায়।",
            "This plan runs out of money before it works.",
          )}
        >
          {t(
            `সবচেয়ে কম cash balance ${tk(s.lowestCash)}, মাস ${num(s.lowestCashMonth)}-এ। দুই partner যে ${tk(p.assumptions.totalInvestment)} দিচ্ছেন তার উপরে এই version-এ আরও `,
            `The lowest cash balance is ${tk(s.lowestCash)} in month ${num(s.lowestCashMonth)}. On top of the ${tk(p.assumptions.totalInvestment)} the partners are putting in, this version of the plan needs a further `,
          )}
          <strong>{tk(s.additionalFundingRequired)}</strong>
          {t(
            " লাগবে। বিনিয়োগ পরিকল্পনা pages-এ চারটা পরিবর্তন দেওয়া আছে, যেগুলো এক টাকাও বাড়তি না তুলে এই ঘাটতি পুরো মিটিয়ে দেয়।",
            ". Investment Planning sets out four changes that close the gap without raising another taka.",
          )}
        </Banner>
      )}

      {p.hardwareEconomics.costIsDerived && (
        <Banner
          tone="warning"
          title={t(
            "এই model-এ hardware-এর cost বের করে নেওয়া, নিশ্চিত করা নয়।",
            "The hardware cost in this model is derived, not confirmed.",
          )}
        >
          {t(
            `${tk(p.assumptions.hardware.unitPrice)} এখন ধরা হচ্ছে client যে দাম দেয় সেটা হিসেবে। আমাদের নিজের cost target margin থেকে পিছিয়ে বের করা, তাই এই pages-এর প্রতিটি margin একটা assumption। আগে hardware partner-এর কাছ থেকে নিশ্চিত হয়ে নিন।`,
            `${tk(p.assumptions.hardware.unitPrice)} is currently being read as the price the client pays. Our own cost has been backed out of the target margin, so every margin on this page is an assumption. Confirm with the hardware partner first.`,
          )}
        </Banner>
      )}

      <KpiGrid>
        <Kpi
          label={t("Revenue, ৩৬ মাস", "Revenue, 36 months")}
          value={tk(s.revenueTotal)}
          sub={`${t("১ম", "Y1")} ${tkShort(s.revenueByYear[0])} · ${t("২য়", "Y2")} ${tkShort(s.revenueByYear[1] ?? 0)} · ${t("৩য়", "Y3")} ${tkShort(s.revenueByYear[2] ?? 0)}`}
        />
        <Kpi
          label={t("নিট মুনাফা, ৩৬ মাস", "Net profit, 36 months")}
          value={tk(s.netProfitTotal)}
          tone={s.netProfitTotal > 0 ? "good" : "critical"}
          sub={`Gross margin ${pct(s.grossMarginPct)} · EBITDA ${tkShort(s.ebitdaTotal)}`}
        />
        <Kpi
          label={t("বিনিয়োগ ফেরত", "Investment payback")}
          value={monthLabel(s.investmentPaybackMonth)}
          tone={s.investmentPaybackMonth === null ? "critical" : "good"}
          sub={`Operating break-even ${monthLabel(s.operatingBreakEvenMonth)}`}
        />
        <Kpi
          label={t("সর্বনিম্ন cash balance", "Lowest cash balance")}
          value={tk(s.lowestCash)}
          tone={s.lowestCash < 0 ? "critical" : s.lowestCash < 200000 ? "warning" : "good"}
          sub={`${t("মাস", "Month")} ${num(s.lowestCashMonth)} · ${t("শেষে", "closing")} ${tkShort(s.closingCash)}`}
        />
      </KpiGrid>

      <div className="grid gap-3 lg:grid-cols-3 mt-3">
        <Kpi
          label={t("৩৬ মাসে জেতা project", "Projects won in 36 months")}
          value={num(s.projectsWon, 1)}
          sub={t("প্রত্যাশিত গড়, নামধরা client-এর সংখ্যা নয়", "Expected value, not a count of signed names")}
        />
        <Kpi
          label={t("প্রথম বছরের গড় deal", "Average first-year deal")}
          value={tk(averageDealValue(p))}
          sub={t(
            `তিন বছরে lifetime value ${tkShort(lifetimeValue(p))}`,
            `Lifetime value ${tkShort(lifetimeValue(p))} over three years`,
          )}
        />
        <Kpi
          label={t("একজন client ধরতে খরচ", "Cost to acquire a customer")}
          value={tk(customerAcquisitionCost(p.rows))}
          sub={t(
            "প্রতি signed contract-এ marketing, যাতায়াত ও delivery-র বাইরের বেতন",
            "Marketing, travel and non-delivery salary per signed contract",
          )}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-2 mt-3">
        <ChartFrame
          title={t("মাসভিত্তিক Revenue", "Revenue by month")}
          note={t(
            "হিসাবে ধরা revenue, নগদ নয়। শুরুতে এলোমেলো, পরে নিয়মিত।",
            "Recognised revenue, not cash. Lumpy early, recurring later.",
          )}
          tableView={
            <DataTable
              rows={p.rows}
              cols={[
                { key: "m", label: t(TERM.month.bn, TERM.month.en), get: (r) => rowLabel(r.label) },
                { key: "rev", label: t(TERM.revenue.bn, TERM.revenue.en), get: (r) => tk(r.revenueTotal) },
                { key: "gp", label: t(TERM.grossProfit.bn, TERM.grossProfit.en), get: (r) => tk(r.grossProfit), negative: (r) => r.grossProfit < 0 },
                { key: "eb", label: t(TERM.ebitda.bn, TERM.ebitda.en), get: (r) => tk(r.ebitda), negative: (r) => r.ebitda < 0 },
              ]}
            />
          }
        >
          <AreaTrend
            data={trend}
            series={[{ key: "revenue", name: t(TERM.revenue.bn, TERM.revenue.en), colour: SERIES[0] }]}
          />
        </ChartFrame>

        <ChartFrame
          title={t(
            "বছরভিত্তিক Revenue, gross profit, EBITDA ও নিট মুনাফা",
            "Revenue, gross profit, EBITDA and net profit by year",
          )}
          note={t(
            "চারটা আলাদা জিনিস। Revenue হলো client যা দেয়; নিট মুনাফা হলো সব খরচের পর যা থাকে।",
            "Four different things. Revenue is what clients pay; net profit is what is left.",
          )}
          tableView={
            <DataTable
              rows={yearly}
              cols={[
                { key: "y", label: "", get: (r) => r.label },
                { key: "r", label: t(TERM.revenue.bn, TERM.revenue.en), get: (r) => tk(r.revenue) },
                { key: "g", label: t(TERM.grossProfit.bn, TERM.grossProfit.en), get: (r) => tk(r.grossProfit), negative: (r) => r.grossProfit < 0 },
                { key: "e", label: t(TERM.ebitda.bn, TERM.ebitda.en), get: (r) => tk(r.ebitda), negative: (r) => r.ebitda < 0 },
                { key: "n", label: t(TERM.netProfit.bn, TERM.netProfit.en), get: (r) => tk(r.netProfit), negative: (r) => r.netProfit < 0 },
              ]}
            />
          }
        >
          <GroupedBars
            data={yearly}
            series={[
              { key: "revenue", name: t(TERM.revenue.bn, TERM.revenue.en), colour: SERIES[0] },
              { key: "grossProfit", name: t(TERM.grossProfit.bn, TERM.grossProfit.en), colour: SERIES[2] },
              { key: "ebitda", name: t(TERM.ebitda.bn, TERM.ebitda.en), colour: SERIES[3] },
              { key: "netProfit", name: t(TERM.netProfit.bn, TERM.netProfit.en), colour: SERIES[1] },
            ]}
          />
        </ChartFrame>
      </div>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">
          {t("তিনটি scenario পাশাপাশি", "All three scenarios side by side")}
        </h3>
        <DataTable
          rows={compare}
          maxHeight="auto"
          cols={[
            { key: "s", label: t(TERM.scenario.bn, TERM.scenario.en), get: (r) => r.label },
            { key: "rev", label: t("Revenue ৩৬ মাস", "Revenue 36m"), get: (r) => tk(r.revenue) },
            { key: "net", label: t("নিট মুনাফা ৩৬ মাস", "Net profit 36m"), get: (r) => tk(r.net), negative: (r) => r.net < 0 },
            { key: "pj", label: t("Project", "Projects"), get: (r) => num(r.projects, 1) },
            { key: "pb", label: t("ফেরত", "Payback"), get: (r) => monthShort(r.payback, t(TERM.never.bn, TERM.never.en)) },
            { key: "tr", label: t("সর্বনিম্ন cash", "Lowest cash"), get: (r) => tk(r.trough), negative: (r) => r.trough < 0 },
            { key: "gp", label: t("বাড়তি টাকা লাগবে", "Extra funding needed"), get: (r) => (r.gap > 0 ? tk(r.gap) : t(TERM.none.bn, TERM.none.en)), negative: (r) => r.gap > 0 },
          ]}
        />
        <p className="dim text-xs mt-3 leading-relaxed">
          {t(
            "Scenario-র নামগুলো বিক্রির পারফরম্যান্স বোঝায়, ভাগ্য নয়। এগুলোর মধ্যে পার্থক্য শুধু কতগুলো lead নিয়ে কাজ হলো আর কত হারে pilot থেকে project হলো — দুটোই partner-দের হাতে।",
            "Scenario names describe sales performance, not luck. The difference between them is the number of leads worked and the rate at which pilots convert — both of which the partners control.",
          )}
        </p>
      </Card>

      {s.warnings.length > 0 && (
        <Card className="mt-3">
          <h3 className="text-sm font-semibold mb-2">
            {t("Model-এর সতর্কতা", "Model warnings")}
          </h3>
          <ul className="muted text-sm space-y-1.5 list-disc pl-5 leading-relaxed">
            {s.warnings.map((w, i) => (
              <li key={i}>{warningText(w, lang)}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
