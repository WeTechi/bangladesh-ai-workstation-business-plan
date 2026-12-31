"use client";

import { useState } from "react";
import { Banner, Btn, Card, DataTable, SectionHeader } from "@/components/ui";
import { ChartFrame, GroupedBars, SERIES } from "@/components/charts";
import { num } from "@/lib/format";
import { FINDINGS, SOLUTIONS, SPECS, VENDOR_BENCH } from "@/lib/content/product";
import { CANVAS, PARTNERSHIP, POSITIONING, SWOT, VALUE_PROPOSITION } from "@/lib/content/strategy";

const TABS = ["Product assessment", "Solutions", "Value & positioning", "Business model canvas", "SWOT", "Partnership"] as const;
type Tab = (typeof TABS)[number];

const FLAG_LABEL = { good: "Strength", watch: "Watch", problem: "Problem" } as const;
const FLAG_COLOUR = { good: "var(--good)", watch: "var(--warning)", problem: "var(--critical)" } as const;

export default function BusinessStrategy() {
  const [tab, setTab] = useState<Tab>("Product assessment");

  const bench = VENDOR_BENCH.map((b) => ({
    label: b.model,
    dense: b.kind === "Dense" ? b.vendorTokensPerSec : 0,
    moe: b.kind === "Sparse MoE" ? b.vendorTokensPerSec : 0,
  }));

  return (
    <div>
      <SectionHeader
        title="Business Strategy"
        subtitle="What is actually being sold, whether the hardware can carry it, and how the two partners divide the work."
        actions={TABS.map((t) => (
          <Btn key={t} variant={tab === t ? "solid" : "ghost"} onClick={() => setTab(t)}>
            {t}
          </Btn>
        ))}
      />

      {tab === "Product assessment" && (
        <div className="space-y-3">
          <Banner tone="info" title="Manufacturer claims are not treated as verified.">
            Everything in the left column comes from the 15-page Focuscom datasheet. Where an
            independent measurement exists it is shown beside it. The vendor&apos;s own benchmark
            table is marked &ldquo;Data from Focuscom Lab, actual performance may vary&rdquo; — and
            where it can be checked against public third-party testing, it is broadly honest, which
            is worth knowing about a supplier.
          </Banner>

          <ChartFrame
            title="Token generation speed by model, from the vendor's own table"
            note="Split by architecture. The pattern is the product strategy: sparse models fly, dense models crawl."
            height={340}
            tableView={
              <DataTable
                rows={VENDOR_BENCH}
                maxHeight="auto"
                cols={[
                  { key: "m", label: "Model", get: (r) => r.model },
                  { key: "k", label: "Architecture", get: (r) => r.kind },
                  { key: "t", label: "Tokens/sec (vendor)", get: (r) => num(r.vendorTokensPerSec, 2) },
                  { key: "i", label: "Independent check", get: (r) => r.independent ?? "—" },
                ]}
              />
            }
          >
            <GroupedBars
              data={bench}
              series={[
                { key: "moe", name: "Sparse mixture-of-experts", colour: SERIES[2] },
                { key: "dense", name: "Dense", colour: SERIES[1] },
              ]}
            />
          </ChartFrame>

          <div className="grid gap-3 lg:grid-cols-2">
            {FINDINGS.map((f) => (
              <Card key={f.title}>
                <h3 className="text-sm font-semibold mb-2 leading-snug">{f.title}</h3>
                <p className="muted text-sm leading-relaxed">{f.body}</p>
              </Card>
            ))}
          </div>

          <Card>
            <h3 className="text-sm font-semibold mb-3">Specification, line by line</h3>
            <div className="scroll-x">
              <table className="data">
                <thead>
                  <tr>
                    <th scope="col">Item</th>
                    <th scope="col">Datasheet says</th>
                    <th scope="col">What it means for us</th>
                    <th scope="col">Verdict</th>
                  </tr>
                </thead>
                <tbody>
                  {SPECS.map((s) => (
                    <tr key={s.item}>
                      <td style={{ fontWeight: 600 }}>{s.item}</td>
                      <td style={{ textAlign: "left", maxWidth: "20rem", whiteSpace: "normal" }}>{s.datasheet}</td>
                      <td style={{ textAlign: "left", maxWidth: "26rem", whiteSpace: "normal" }} className="muted">{s.comment}</td>
                      <td>
                        {s.flag && (
                          <span className="chip" style={{ color: FLAG_COLOUR[s.flag], borderColor: FLAG_COLOUR[s.flag] }}>
                            {FLAG_LABEL[s.flag]}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === "Solutions" && (
        <div className="grid gap-3 lg:grid-cols-2">
          {SOLUTIONS.map((s) => (
            <Card key={s.code}>
              <div className="flex items-baseline gap-2">
                <span className="chip" style={{ color: "var(--accent)", borderColor: "var(--accent)" }}>
                  Solution {s.code}
                </span>
                <h3 className="text-sm font-semibold">{s.name}</h3>
              </div>
              <p className="text-sm mt-2 leading-relaxed" style={{ color: "var(--text-primary)" }}>
                {s.pitch}
              </p>
              <ul className="muted text-sm mt-3 space-y-1 list-disc pl-5 leading-relaxed">
                {s.scope.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <div className="mt-3 pt-3 border-t hairline text-xs leading-relaxed">
                <div><span className="dim font-semibold">First buyer: </span><span className="muted">{s.firstBuyer}</span></div>
                <div className="mt-1.5"><span className="dim font-semibold">Why: </span><span className="muted">{s.why}</span></div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "Value & positioning" && (
        <div className="space-y-3">
          <Card>
            <h3 className="text-sm font-semibold mb-2">Value proposition</h3>
            <p className="text-base leading-relaxed">{VALUE_PROPOSITION.oneLine}</p>
            <div className="grid gap-3 sm:grid-cols-2 mt-4 text-sm">
              <div><span className="dim font-semibold">For </span><span className="muted">{VALUE_PROPOSITION.for}</span></div>
              <div><span className="dim font-semibold">Unlike </span><span className="muted">{VALUE_PROPOSITION.unlike}</span></div>
              <div><span className="dim font-semibold">We </span><span className="muted">{VALUE_PROPOSITION.we}</span></div>
              <div><span className="dim font-semibold">Proof </span><span className="muted">{VALUE_PROPOSITION.proof}</span></div>
            </div>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold mb-2">Positioning</h3>
            <p className="text-base leading-relaxed mb-4">{POSITIONING.statement}</p>
            <ul className="muted text-sm space-y-2 list-disc pl-5 leading-relaxed">
              {POSITIONING.notThis.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <div className="mt-4 p-3 rounded-lg text-sm leading-relaxed" style={{ background: "var(--surface-2)" }}>
              <span className="font-semibold">On price: </span>
              <span className="muted">{POSITIONING.priceStance}</span>
            </div>
          </Card>
        </div>
      )}

      {tab === "Business model canvas" && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CANVAS.map((b) => (
            <Card key={b.block}>
              <h3 className="text-xs font-semibold uppercase tracking-wider dim mb-2.5">{b.block}</h3>
              <ul className="muted text-sm space-y-1.5 list-disc pl-4 leading-relaxed">
                {b.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      {tab === "SWOT" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              ["Strengths", SWOT.strengths, "var(--good)"],
              ["Weaknesses", SWOT.weaknesses, "var(--warning)"],
              ["Opportunities", SWOT.opportunities, "var(--series-1)"],
              ["Threats", SWOT.threats, "var(--critical)"],
            ] as const
          ).map(([title, items, colour]) => (
            <Card key={title} className="h-full">
              <h3 className="text-sm font-semibold mb-3" style={{ color: colour }}>
                {title}
              </h3>
              <ul className="muted text-sm space-y-2 list-disc pl-5 leading-relaxed">
                {items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      {tab === "Partnership" && (
        <Card>
          <h3 className="text-sm font-semibold mb-1">Partnership structure</h3>
          <p className="dim text-xs mb-4 leading-relaxed">
            Agree all of this in writing before the first purchase order. Every line here is
            something that is cheap to settle now and expensive to argue about in year two.
          </p>
          <DataTable
            rows={PARTNERSHIP}
            maxHeight="auto"
            cols={[
              { key: "t", label: "Topic", get: (r) => r.topic },
              { key: "p", label: "Recommended position", get: (r) => r.position },
            ]}
          />
        </Card>
      )}
    </div>
  );
}
