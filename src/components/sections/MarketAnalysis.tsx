"use client";

import { useState } from "react";
import { Banner, Card, DataTable, SectionHeader } from "@/components/ui";
import { type Confidence } from "@/lib/content/market";
import { marketContent } from "@/lib/content";
import { useStore } from "@/state/store";

const CONF_LABEL: Record<Confidence, { bn: string; en: string }> = {
  reasoned: { bn: "কাঠামো থেকে যুক্তি", en: "Reasoned from structure" },
  assumption: { bn: "Assumption — যাচাই করুন", en: "Assumption — test it" },
  unknown: { bn: "অজানা", en: "Unknown" },
};
const CONF_COLOUR: Record<Confidence, string> = {
  reasoned: "var(--good)",
  assumption: "var(--warning)",
  unknown: "var(--critical)",
};

export default function MarketAnalysis() {
  const { lang, t } = useStore();
  const { COMPETITION, SECTORS, UNKNOWNS } = marketContent(lang);
  const [open, setOpen] = useState<number>(2);

  return (
    <div>
      <SectionHeader
        title={t("বাজার বিশ্লেষণ", "Market Analysis")}
        subtitle={t(
          "সাতটি খাত, সাজানো হয়েছে প্রথম বছরে কে টাকা দেওয়া client এনে দেওয়ার সম্ভাবনা বেশি সেই হিসাবে — সুযোগটা শুনতে কত বড় লাগে সেই হিসাবে নয়।",
          "Seven sectors, ranked by how likely each is to produce a paying customer in the first year — not by how large the opportunity sounds.",
        )}
      />

      <Banner
        tone="warning"
        title={t(
          "এই pages-এ বাজারের আকারের কোনো সংখ্যা নেই, আর সেটা ইচ্ছে করেই।",
          "There are no market-size figures on this page, and that is deliberate.",
        )}
      >
        {t(
          "বাংলাদেশে enterprise private-AI বাজারের আকার, স্থানীয় প্রতিযোগীর দাম বা গ্রহণের হার — কোনোটিরই বিশ্বাসযোগ্য উৎস পাওয়া যায়নি। এই সংখ্যাগুলো প্রকাশ্যে নেই, আর বানিয়ে লিখলে এই নথিটা কর্তৃত্বপূর্ণ মনে হতো কিন্তু কোনো কাজেই লাগত না। তার বদলে এখানে আছে কাঠামোগত যুক্তি: সমস্যাটা কার, চেক কে সই করেন, তাঁদের কী আটকায়, আর তাঁদের কাছে কীভাবে পৌঁছানো যায়। সত্যিকারের পাঁচটি খোলা প্রশ্ন এই pages-এর নিচে দেওয়া আছে — প্রথম নব্বই দিন ওগুলোর উত্তর বের করার জন্যই।",
          "No credible source could be found for the size of the enterprise private-AI market in Bangladesh, for local competitor pricing, or for adoption rates. Those numbers do not exist publicly, and inventing them would make this document feel authoritative while being worthless. What follows is structural reasoning: who has the problem, who signs the cheque, what stops them, and how to reach them. The five genuinely open questions are listed at the bottom of this page, and the first ninety days exist to answer them.",
        )}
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
                      {t(CONF_LABEL[s.confidence].bn, CONF_LABEL[s.confidence].en)}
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
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2">{t("Use case", "Use cases")}</h4>
                      <ul className="muted text-sm space-y-1 list-disc pl-4 leading-relaxed">
                        {s.useCases.map((x) => <li key={x}>{x}</li>)}
                      </ul>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">{t("কষ্টের জায়গা", "Pain points")}</h4>
                      <ul className="muted text-sm space-y-1 list-disc pl-4 leading-relaxed">
                        {s.painPoints.map((x) => <li key={x}>{x}</li>)}
                      </ul>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">{t("গ্রহণে বাধা", "Adoption barriers")}</h4>
                      <ul className="muted text-sm space-y-1 list-disc pl-4 leading-relaxed">
                        {s.barriers.map((x) => <li key={x}>{x}</li>)}
                      </ul>
                    </div>
                    <div>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2">{t("সই করেন কে", "Who signs")}</h4>
                      <p className="muted text-sm leading-relaxed">{s.decisionMakers.join(" · ")}</p>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">{t("বাজেট", "Budget")}</h4>
                      <p className="muted text-sm leading-relaxed">{s.budget}</p>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">{t("বিক্রির চক্র", "Sales cycle")}</h4>
                      <p className="muted text-sm leading-relaxed">{s.salesCycle}</p>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">{t("বাজারে ঢোকা", "Market entry")}</h4>
                      <p className="muted text-sm leading-relaxed">{s.entry}</p>
                      <h4 className="dim text-[0.7rem] font-semibold uppercase tracking-wider mb-2 mt-4">{t("কীভাবে ধরবেন", "How to acquire")}</h4>
                      <p className="muted text-sm leading-relaxed">{s.acquisition}</p>
                    </div>
                  </div>
                  <div className="mt-4 p-3 rounded-lg text-xs leading-relaxed" style={{ background: "var(--surface-2)" }}>
                    <span className="font-semibold" style={{ color: CONF_COLOUR[s.confidence] }}>
                      {t(CONF_LABEL[s.confidence].bn, CONF_LABEL[s.confidence].en)}:{" "}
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
        <h3 className="text-sm font-semibold mb-3">{t("প্রতিযোগিতায় আমাদের অবস্থান", "Competitive position")}</h3>
        <DataTable
          rows={COMPETITION}
          maxHeight="auto"
          cols={[
            { key: "w", label: t("প্রতিযোগী", "Competitor"), get: (r) => r.who },
            { key: "s", label: t("তাদের শক্তি", "Their strength"), get: (r) => r.strength },
            { key: "k", label: t("তাদের দুর্বলতা", "Their weakness"), get: (r) => r.weakness },
            { key: "p", label: t("আমরা কীভাবে দাঁড়াব", "How we position"), get: (r) => r.position },
          ]}
        />
      </Card>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-1">{t("যা আমরা জানি না", "What we do not know")}</h3>
        <p className="dim text-xs mb-3 leading-relaxed">
          {t(
            "পাঁচটি প্রশ্ন, যেগুলোর উত্তর বের করার জন্যই প্রথম নব্বই দিন। উত্তর না পাওয়া পর্যন্ত এই model-এর প্রতিটি revenue সংখ্যা একটা অনুমান মাত্র।",
            "Five questions the first ninety days exist to answer. Until they are answered, every revenue figure in this model is a hypothesis.",
          )}
        </p>
        <ol className="muted text-sm space-y-2.5 list-decimal pl-5 leading-relaxed">
          {UNKNOWNS.map((u) => <li key={u}>{u}</li>)}
        </ol>
      </Card>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">{t("কোন খাতে কোন ক্রমে যাবেন", "Recommended order of attack")}</h3>
        <p className="muted text-sm leading-relaxed">
          {t(
            "শুরু করুন ISP আর data centre দিয়ে, কারণ একমাত্র ওই ঘরেই এই দলটা উপস্থিত সবচেয়ে বিশ্বাসযোগ্য vendor, আর সেখানে buyer ব্র্যান্ড দেখে নয় — demo দেখে সিদ্ধান্ত নেন। প্রথম জয়টা কাজে লাগিয়ে কর্পোরেট প্রতিষ্ঠানে ঢুকুন, যেখানে HR আর policy assistant দেখানো দুনিয়ার সবচেয়ে সহজ কাজ। ব্যাংকে যান তৃতীয় ধাপে, পেছনে নাম ধরে একটা reference নিয়ে — আগে গেলে ছয় মাস security review-তে কাটবে আর দেখানোর মতো কিছু থাকবে না। বিশ্ববিদ্যালয়কে revenue নয়, marketing হিসেবেই ধরুন।",
            "Start with ISPs and data centres, because that is the one room where this team is the most credible vendor present and the buyer decides on the demonstration rather than on a brand. Use the first win to open corporate enterprises, where the HR and policy assistant is the easiest thing in the world to demonstrate. Approach banks third, with a named reference already behind you — going there first means spending six months in a security review with nothing to show. Treat universities as marketing, not as revenue.",
          )}
        </p>
      </Card>
    </div>
  );
}
