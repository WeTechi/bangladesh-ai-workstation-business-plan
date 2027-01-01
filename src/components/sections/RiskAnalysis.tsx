"use client";

import { useStore } from "@/state/store";
import { Banner, Card, Kpi, KpiGrid, SectionHeader } from "@/components/ui";
import { num, tk } from "@/lib/format";
import { type Risk } from "@/lib/content/strategy";
import { strategyContent } from "@/lib/content";

const SCORE = { Low: 1, Medium: 2, High: 3, Severe: 4 } as const;

function score(r: Risk): number {
  return SCORE[r.likelihood] * SCORE[r.impact];
}

function tone(n: number): { label: { bn: string; en: string }; colour: string } {
  if (n >= 9) return { label: { bn: "সংকটজনক", en: "Critical" }, colour: "var(--critical)" };
  if (n >= 6) return { label: { bn: "গুরুতর", en: "Serious" }, colour: "var(--serious)" };
  if (n >= 3) return { label: { bn: "নজরে রাখুন", en: "Watch" }, colour: "var(--warning)" };
  return { label: { bn: "কম", en: "Low" }, colour: "var(--good)" };
}

/** The engine-independent scale words, so the register reads in Bangla too. */
const LEVEL_BN: Record<string, string> = {
  Low: "কম",
  Medium: "মাঝারি",
  High: "বেশি",
  Severe: "তীব্র",
};

export default function RiskAnalysis() {
  const { projection: p, lang, t } = useStore();
  const { RISKS } = strategyContent(lang);
  const ranked = [...RISKS].sort((a, b) => score(b) - score(a));
  const critical = ranked.filter((r) => score(r) >= 9);

  return (
    <div>
      <SectionHeader
        title={t("ঝুঁকি বিশ্লেষণ", "Risk Analysis")}
        subtitle={t(
          "বারোটি ঝুঁকি, সম্ভাবনা বনাম প্রভাব দিয়ে নম্বর দেওয়া, প্রত্যেকটির নাম ধরে একজন দায়িত্বশীল। যে ঝুঁকির মালিক নেই, সেটা ঝুঁকি নয় — ইচ্ছা।",
          "Twelve risks, scored by likelihood against impact, each with a named owner. A risk without an owner is a wish.",
        )}
      />

      <Banner tone="critical" title={`${critical.length} risks score as critical and need a decision before the first purchase order.`}>
        {critical.map((r) => r.risk).join(" · ")}
      </Banner>

      <KpiGrid>
        <Kpi
          label={t("নজরে রাখা ঝুঁকি", "Risks tracked")}
          value={num(RISKS.length)}
          sub={t(
            "বাণিজ্যিক, cash, technical, সরবরাহ, নিরাপত্তা, বাজার, delivery ও অংশীদারত্ব জুড়ে",
            "Across commercial, cash, technical, supply, security, market, delivery and partnership",
          )}
        />
        <Kpi
          label={t("সংকটজনক", "Critical")}
          value={num(critical.length)}
          tone="critical"
          sub={t("সম্ভাবনা গুণ প্রভাব ৯ বা তার বেশি", "Likelihood times impact of 9 or more")}
        />
        <Kpi
          label={t("এই scenario-তে cash ঘাটতি", "Cash gap in this scenario")}
          value={p.summary.additionalFundingRequired > 0 ? tk(p.summary.additionalFundingRequired) : "None"}
          tone={p.summary.additionalFundingRequired > 0 ? "critical" : "good"}
          sub={t("R2, এখনকার assumption থেকে সরাসরি মাপা", "R2, measured live from the current assumptions")}
        />
        <Kpi
          label={t("Hardware-এর cost নিশ্চিত?", "Hardware cost confirmed?")}
          value={p.hardwareEconomics.costIsDerived ? t("না", "No") : t("cost ধরা হয়েছে", "Treated as cost")}
          tone={p.hardwareEconomics.costIsDerived ? "critical" : "warning"}
          sub={t("R1, plan-এর সবচেয়ে বড় অজানা", "R1, the single largest unknown in the plan")}
        />
      </KpiGrid>

      <Card className="mt-3">
        <h3 className="text-sm font-semibold mb-3">{t("ঝুঁকির তালিকা", "Risk register")}</h3>
        <div className="scroll-x">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">{t("ক্রম", "ID")}</th>
                <th scope="col">{t("ধরন", "Category")}</th>
                <th scope="col">{t("ঝুঁকি", "Risk")}</th>
                <th scope="col">{t("সম্ভাবনা", "Likelihood")}</th>
                <th scope="col">{t("প্রভাব", "Impact")}</th>
                <th scope="col">{t("মাত্রা", "Rating")}</th>
                <th scope="col">{t("প্রতিকার", "Mitigation")}</th>
                <th scope="col">{t("দায়িত্বে", "Owner")}</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((r) => {
                const rating = tone(score(r));
                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.id}</td>
                    <td>{r.category}</td>
                    <td style={{ textAlign: "left", maxWidth: "22rem", whiteSpace: "normal" }}>{r.risk}</td>
                    <td>{t(LEVEL_BN[r.likelihood] ?? r.likelihood, r.likelihood)}</td>
                    <td>{t(LEVEL_BN[r.impact] ?? r.impact, r.impact)}</td>
                    <td>
                      <span
                        className="chip"
                        style={{ color: rating.colour, borderColor: rating.colour }}
                      >
                        {t(rating.label.bn, rating.label.en)}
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
        <h3 className="text-sm font-semibold mb-3">
          {t("যে তিনটি সত্যিই ব্যবসা থামিয়ে দিতে পারে", "The three that would actually stop the business")}
        </h3>
        <ol className="muted text-sm space-y-3 list-decimal pl-5 leading-relaxed">
          <li>
            <strong>
              {t("সাত মাসের দিকে টাকা ফুরিয়ে যাওয়া।", "Running out of cash around month seven.")}
            </strong>{" "}
            {t(
              `ব্যবসা খারাপ চলছে বলে নয় — ${tk(p.assumptions.totalInvestment)} তহবিলের ${tk(p.assumptions.hardware.unitPrice)} প্রথম সপ্তাহেই একটা demo মেশিনে চলে যায়, আর client টাকা দেওয়ার আগেই stock-এর দাম মেটাতে হয়। খরচবিহীন চারটা পরিবর্তনেই এটা সারে; বিনিয়োগ পরিকল্পনা pages-এ সেগুলো মেপে দেখানো আছে।`,
              `Not because the business is failing, but because ${tk(p.assumptions.hardware.unitPrice)} of a ${tk(p.assumptions.totalInvestment)} fund goes into one demo machine in week one and stock is paid for before clients pay us. Four no-cost changes fix it; they are measured on the Investment Planning page.`,
            )}
          </li>
          <li>
            <strong>
              {t(
                `${tk(p.assumptions.hardware.unitPrice)} আসলে client-এর দাম ছিল — এটা জানা।`,
                `Discovering the ${tk(p.assumptions.hardware.unitPrice)} was the client price.`,
              )}
            </strong>{" "}
            {t(
              "এর পরের সবকিছু উল্টে যায়। এই সপ্তাহেই প্রশ্নটা করুন, উত্তরটা লিখিতভাবে নিন, আর একটা quotation বের হওয়ার আগে model-টা দুইভাবেই চালিয়ে দেখুন।",
              "Everything downstream inverts. Ask the question this week, get the answer in writing, and run the model both ways before a single quotation goes out.",
            )}
          </li>
          <li>
            <strong>
              {t(
                "Client-এর অফিসে একটা unit মরে গেল, আর service তিন থেকে ছয় সপ্তাহ দূরে।",
                "A dead unit at a client site with service three to six weeks away.",
              )}
            </strong>{" "}
            {t(
              "পুরো unit-এর warranty এক বছর, আর service হয় শেনজেনে। লিখিত advance replacement বা তাকে রাখা একটা বাড়তি unit না থাকলে একটামাত্র hardware ব্যর্থতাই support ব্যবসা আর তার সাথে reference-টাও শেষ করে দিতে পারে।",
              "The full-unit warranty is one year and is serviced in Shenzhen. Without advance replacement in writing, or a spare on the shelf, one hardware failure can end the support business and the reference along with it.",
            )}
          </li>
        </ol>
      </Card>
    </div>
  );
}
