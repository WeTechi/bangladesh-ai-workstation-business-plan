"use client";

import { useState } from "react";
import { Banner, Card, DataTable, SectionHeader } from "@/components/ui";
import { COMPETITION, SECTORS, UNKNOWNS, type Confidence } from "@/lib/content/market";

const CONF_LABEL: Record<Confidence, string> = {
  reasoned: "Reasoned from structure",
  assumption: "Assumption — test it",
  unknown: "Unknown",
};
const CONF_COLOUR: Record<Confidence, string> = {
  reasoned: "var(--good)",
  assumption: "var(--warning)",
  unknown: "var(--critical)",
};

export default function MarketAnalysis() {
  const [open, setOpen] = useState<number>(2);

  return (
    <div>
      <SectionHeader
        title="Market Analysis"
        subtitle="Seven sectors, ranked by how likely each is to produce a paying customer in the first year — not by how large the opportunity sounds."
      />

      <Banner tone="warning" title="There are no market-size figures on this page, and that is deliberate.">
        No credible source could be found for the size of the enterprise private-AI market in
        Bangladesh, for local competitor pricing, or for adoption rates. Those numbers do not exist
        publicly, and inventing them would make this document feel authoritative while being
        worthless. What follows is structural reasoning: who has the problem, who signs the cheque,
        what stops them, and how to reach them. The five genuinely open questions are listed at the
        bottom of this page, and the first ninety days exist to answer them.
      </Banner>

      <div className="space-y-2.5">
        {SECTORS.map((s) => {
          const isOpen = open === s.rank;
          return (
            <Card key={s.rank} pad={false}>
              <button
                type="button"
                className="w-full text-left card-pad flex items-start gap-3"
                onClick={() => setOpen(isOpen ? -1 : s.rank)}
                aria-expanded={isOpen}
              >
                <span
                  className="shrink-0 inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold"
                  style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
                >
                  {s.rank}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">{s.name}</span>
                    <span className="chip" style={{ color: CONF_COLOUR[s.confidence], borderColor: CONF_COLOUR[s.confidence] }}>
                      {CONF_LABEL[s.confidence]}
                    </span>
                    <span className="chip">{s.salesCycle.split(".")[0]}</span>
                  </span>
                  {!isOpen && <span className="muted text-xs mt-1.5 block leading-relaxed">{s.confidenceNote}</span>}
                </span>
                <span className="dim text-lg leading-none shrink-0" aria-hidden>
                  {isOpen ? "−" : "+"}
                </span>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 -mt-1">
                  <div className="grid gap-5 lg:grid-cols-2">
                    <div>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2">Use cases</h4>
                      <ul className="muted text-sm space-y-1 list-disc pl-4 leading-relaxed">
                        {s.useCases.map((x) => <li key={x}>{x}</li>)}
                      </ul>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">Pain points</h4>
                      <ul className="muted text-sm space-y-1 list-disc pl-4 leading-relaxed">
                        {s.painPoints.map((x) => <li key={x}>{x}</li>)}
                      </ul>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">Adoption barriers</h4>
                      <ul className="muted text-sm space-y-1 list-disc pl-4 leading-relaxed">
                        {s.barriers.map((x) => <li key={x}>{x}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2">Who signs</h4>
                      <p className="muted text-sm leading-relaxed">{s.decisionMakers.join(" · ")}</p>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">Budget</h4>
                      <p className="muted text-sm leading-relaxed">{s.budget}</p>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">Sales cycle</h4>
                      <p className="muted text-sm leading-relaxed">{s.salesCycle}</p>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">Market entry</h4>
                      <p className="muted text-sm leading-relaxed">{s.entry}</p>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">How to acquire</h4>
                      <p className="muted text-sm leading-relaxed">{s.acquisition}</p>
                    </div>
                  </div>
                  <div className="mt-4 p-3 rounded-lg text-xs leading-relaxed" style={{ background: "var(--surface-2)" }}>
                    <span className="font-semibold" style={{ color: CONF_COLOUR[s.confidence] }}>
                      {CONF_LABEL[s.confidence]}:{" "}
                    </span>
                    <span className="muted">{s.confidenceNote}</span>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">Competitive position</h3>
        <DataTable
          rows={COMPETITION}
          maxHeight="auto"
          cols={[
            { key: "w", label: "Competitor", get: (r) => r.who },
            { key: "s", label: "Their strength", get: (r) => r.strength },
            { key: "k", label: "Their weakness", get: (r) => r.weakness },
            { key: "p", label: "How we position", get: (r) => r.position },
          ]}
        />
      </Card>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-1">What we do not know</h3>
        <p className="dim text-xs mb-3 leading-relaxed">
          Five questions the first ninety days exist to answer. Until they are answered, every
          revenue figure in this model is a hypothesis.
        </p>
        <ol className="muted text-sm space-y-2.5 list-decimal pl-5 leading-relaxed">
          {UNKNOWNS.map((u) => <li key={u}>{u}</li>)}
        </ol>
      </Card>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">Recommended order of attack</h3>
        <p className="muted text-sm leading-relaxed">
          Start with ISPs and data centres, because that is the one room where this team is the
          most credible vendor present and the buyer decides on the demonstration rather than on a
          brand. Use the first win to open corporate enterprises, where the HR and policy assistant
          is the easiest thing in the world to demonstrate. Approach banks third, with a named
          reference already behind you — going there first means spending six months in a security
          review with nothing to show. Treat universities as marketing, not as revenue.
        </p>
      </Card>
    </div>
  );
}
