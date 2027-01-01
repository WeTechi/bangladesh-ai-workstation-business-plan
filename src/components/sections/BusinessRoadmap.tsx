"use client";

import { useStore } from "@/state/store";
import { Card, DataTable, SectionHeader } from "@/components/ui";
import { num, tk } from "@/lib/format";
import { strategyContent } from "@/lib/content";

export default function BusinessRoadmap() {
  const { projection: p, lang, t } = useStore();
  const { PLAN_90, ROADMAP_12, ROADMAP_3Y } = strategyContent(lang);
  const q = [1, 2, 3, 4].map((n) => {
    const rows = p.rows.filter((r) => r.year === 1 && Math.floor((r.month - 1) / 3) + 1 === n);
    return {
      quarter: `Q${n}`,
      revenue: rows.reduce((s, r) => s + r.revenueTotal, 0),
      pilots: rows.reduce((s, r) => s + r.paidPilotsStarted, 0),
      contracts: rows.reduce((s, r) => s + r.contractsSigned, 0),
      closing: rows.length ? rows[rows.length - 1].closingCash : 0,
    };
  });

  return (
    <div>
      <SectionHeader
        title={t("রোডম্যাপ", "Business Roadmap")}
        subtitle={t(
          "প্রথমে নব্বই দিন বিস্তারিত, তারপর চার quarter, তারপর তিন বছর। যত দূরের কথা, তত কম সেটা পরিকল্পনা আর তত বেশি সেটা দিকনির্দেশ।",
          "Ninety days in detail, then four quarters, then three years. The further out it goes, the less it is a plan and the more it is a direction.",
        )}
      />

      <Card>
        <h3 className="text-sm font-semibold mb-1">{t("প্রথম নব্বই দিন", "The first ninety days")}</h3>
        <p className="dim text-xs mb-4 leading-relaxed">
          {t(
            "এমনভাবে লেখা, যাতে একটা সপ্তাহ এর সাথে মিলিয়ে যাচাই করা যায়। প্রতিটি ধাপে একটাই লক্ষ্য আর একটাই শর্ত; শর্তটা পূরণ না হলে পরের ধাপ সময়মতো শুরু হবে না।",
            "Written so that a week can be judged against it. Each phase has one goal and one exit condition; if the exit condition is not met, the next phase does not start on schedule.",
          )}
        </p>
        <div className="space-y-3">
          {PLAN_90.map((ph, i) => (
            <div key={ph.phase} className="flex gap-4">
              <div className="shrink-0 flex flex-col items-center">
                <span
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold"
                  style={{ background: "var(--accent)", color: "#fff" }}
                >
                  {i + 1}
                </span>
                {i < PLAN_90.length - 1 && (
                  <span className="w-px flex-1 mt-1" style={{ background: "var(--border-strong)" }} />
                )}
              </div>
              <div className="pb-5 min-w-0">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-sm font-semibold">{ph.phase}</span>
                  <span className="chip">{ph.goal}</span>
                </div>
                <ul className="muted text-sm mt-2 space-y-1 list-disc pl-4 leading-relaxed">
                  {ph.actions.map((a) => <li key={a}>{a}</li>)}
                </ul>
                <div className="mt-2.5 text-xs leading-relaxed">
                  <span className="dim font-semibold">{t("শর্ত: ", "Exit condition: ")}</span>
                  <span style={{ color: "var(--good)" }}>{ph.exit}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-3 lg:grid-cols-2 mt-3">
        <Card>
          <h3 className="text-sm font-semibold mb-3">{t("বারো মাসের রোডম্যাপ", "Twelve-month roadmap")}</h3>
          <div className="space-y-3">
            {ROADMAP_12.map((r) => (
              <div key={r.quarter} className="p-3 rounded-lg" style={{ background: "var(--surface-2)" }}>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold">{r.quarter}</span>
                  <span className="muted text-sm">{r.theme}</span>
                </div>
                <ul className="muted text-xs mt-2 space-y-1 list-disc pl-4 leading-relaxed">
                  {r.milestones.map((m) => <li key={m}>{m}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold mb-1">
            {t("Model প্রথম বছরে যা আশা করে", "What the model expects in year one")}
          </h3>
          <p className="dim text-xs mb-3 leading-relaxed">
            {t(
              "বাঁ পাশের রোডম্যাপটা আমাদের ইচ্ছা; নিচের টেবিলটা এখনকার assumption আসলে যা তৈরি করে। দুটো না মিললে এর কোনো একটা ভুল।",
              "The roadmap on the left is the intent; the table below is what the current assumptions actually produce. If they disagree, one of the two is wrong.",
            )}
          </p>
          <DataTable
            rows={q}
            maxHeight="auto"
            cols={[
              { key: "q", label: t("Quarter", "Quarter"), get: (r) => r.quarter },
              { key: "p", label: t("Pilot", "Pilots"), get: (r) => num(r.pilots, 1) },
              { key: "c", label: t("Contract", "Contracts"), get: (r) => num(r.contracts, 2) },
              { key: "r", label: t("Revenue", "Revenue"), get: (r) => tk(r.revenue) },
              { key: "x", label: t("Quarter শেষে cash", "Cash at quarter end"), get: (r) => tk(r.closing), negative: (r) => r.closing < 0 },
            ]}
          />
          <div className="mt-4 space-y-3">
            {ROADMAP_3Y.map((y) => (
              <div key={y.year}>
                <div className="text-sm font-semibold">
                  {y.year} — {y.title}
                </div>
                <p className="muted text-sm mt-1 leading-relaxed">{y.body}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
