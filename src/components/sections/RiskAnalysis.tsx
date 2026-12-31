"use client";

import { useStore } from "@/state/store";
import { Banner, Card, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { tk } from "@/lib/format";
import { RISKS, type Risk } from "@/lib/content/strategy";

const SCORE = { Low: 1, Medium: 2, High: 3, Severe: 4 } as const;

function score(r: Risk): number {
  return SCORE[r.likelihood] * SCORE[r.impact];
}

function tone(n: number): { label: string; colour: string } {
  if (n >= 9) return { label: "Critical", colour: "var(--critical)" };
  if (n >= 6) return { label: "Serious", colour: "var(--serious)" };
  if (n >= 3) return { label: "Watch", colour: "var(--warning)" };
  return { label: "Low", colour: "var(--good)" };
}

export default function RiskAnalysis() {
  const { projection: p } = useStore();
  const ranked = [...RISKS].sort((a, b) => score(b) - score(a));
  const critical = ranked.filter((r) => score(r) >= 9);

  return (
    <div>
      <SectionHeader
        title="Risk Analysis"
        subtitle="Twelve risks, scored by likelihood against impact, each with a named owner. A risk without an owner is a wish."
      />

      <Banner tone="critical" title={`${critical.length} risks score as critical and need a decision before the first purchase order.`}>
        {critical.map((r) => r.risk).join(" · ")}
      </Banner>

      <KpiGrid>
        <Kpi label="Risks tracked" value={String(RISKS.length)} sub="Across commercial, cash, technical, supply, security, market, delivery and partnership" />
        <Kpi label="Critical" value={String(critical.length)} tone="critical" sub="Likelihood times impact of 9 or more" />
        <Kpi
          label="Cash gap in this scenario"
          value={p.summary.additionalFundingRequired > 0 ? tk(p.summary.additionalFundingRequired) : "None"}
          tone={p.summary.additionalFundingRequired > 0 ? "critical" : "good"}
          sub="R2, measured live from the current assumptions"
        />
        <Kpi
          label="Hardware cost confirmed?"
          value={p.hardwareEconomics.costIsDerived ? "No" : "Treated as cost"}
          tone={p.hardwareEconomics.costIsDerived ? "critical" : "warning"}
          sub="R1, the single largest unknown in the plan"
        />
      </KpiGrid>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">Risk register</h3>
        <div className="scroll-x">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Category</th>
                <th scope="col">Risk</th>
                <th scope="col">Likelihood</th>
                <th scope="col">Impact</th>
                <th scope="col">Rating</th>
                <th scope="col">Mitigation</th>
                <th scope="col">Owner</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((r) => {
                const t = tone(score(r));
                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.id}</td>
                    <td>{r.category}</td>
                    <td style={{ textAlign: "left", maxWidth: "22rem", whiteSpace: "normal" }}>{r.risk}</td>
                    <td>{r.likelihood}</td>
                    <td>{r.impact}</td>
                    <td>
                      <span className="chip" style={{ color: t.colour, borderColor: t.colour }}>
                        {t.label}
                      </span>
                    </td>
                    <td className="muted" style={{ textAlign: "left", maxWidth: "26rem", whiteSpace: "normal" }}>{r.mitigation}</td>
                    <td>{r.owner}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">The three that would actually stop the business</h3>
        <ol className="muted text-sm space-y-3 list-decimal pl-5 leading-relaxed">
          <li>
            <strong>Running out of cash around month seven.</strong> Not because the business is
            failing, but because Tk 550,000 of a Tk 1,000,000 fund goes into one demo machine in
            week one and stock is paid for before clients pay us. Four no-cost changes fix it; they
            are measured on the Investment Planning page.
          </li>
          <li>
            <strong>Discovering the Tk 550,000 was the client price.</strong> Everything downstream
            inverts. Ask the question this week, get the answer in writing, and run the model both
            ways before a single quotation goes out.
          </li>
          <li>
            <strong>A dead unit at a client site with service three to six weeks away.</strong> The
            full-unit warranty is one year and is serviced in Shenzhen. Without advance replacement
            in writing, or a spare on the shelf, one hardware failure can end the support business
            and the reference along with it.
          </li>
        </ol>
      </Card>
    </div>
  );
}
