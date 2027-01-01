"use client";

import { useState } from "react";
import { Banner, Btn, Card, DataTable, SectionHeader } from "@/components/ui";
import { ChartFrame, GroupedBars, SERIES } from "@/components/charts";
import { num } from "@/lib/format";
import { useStore } from "@/state/store";
import { productContent, strategyContent } from "@/lib/content";

const TABS = ["Product assessment", "Solutions", "Value & positioning", "Business model canvas", "SWOT", "Partnership"] as const;
type Tab = (typeof TABS)[number];

const TAB_BN: Record<Tab, string> = {
  "Product assessment": "পণ্য যাচাই",
  Solutions: "Solution",
  "Value & positioning": "মূল্য ও অবস্থান",
  "Business model canvas": "Business model canvas",
  SWOT: "SWOT",
  Partnership: "অংশীদারত্ব",
};

const FLAG_LABEL = {
  good: { bn: "শক্তি", en: "Strength" },
  watch: { bn: "নজরে রাখুন", en: "Watch" },
  problem: { bn: "সমস্যা", en: "Problem" },
} as const;
const FLAG_COLOUR = { good: "var(--good)", watch: "var(--warning)", problem: "var(--critical)" } as const;

export default function BusinessStrategy() {
  const { lang, t } = useStore();
  const { FINDINGS, SOLUTIONS, SPECS, VENDOR_BENCH } = productContent(lang);
  const { CANVAS, PARTNERSHIP, POSITIONING, SWOT, VALUE_PROPOSITION } = strategyContent(lang);
  const [tab, setTab] = useState<Tab>("Product assessment");

  const bench = VENDOR_BENCH.map((b) => ({
    label: b.model,
    dense: b.kind === "Dense" ? b.vendorTokensPerSec : 0,
    moe: b.kind === "Sparse MoE" ? b.vendorTokensPerSec : 0,
  }));

  return (
    <div>
      <SectionHeader
        title={t("ব্যবসার কৌশল", "Business Strategy")}
        subtitle={t(
          "আসলে কী বিক্রি হচ্ছে, hardware সেটা বইতে পারবে কিনা, আর দুই partner কাজ কীভাবে ভাগ করবেন।",
          "What is actually being sold, whether the hardware can carry it, and how the two partners divide the work.",
        )}
        actions={TABS.map((name) => (
          <Btn
            key={name}
            variant={tab === name ? "solid" : "ghost"}
            onClick={() => setTab(name)}
          >
            {t(TAB_BN[name], name)}
          </Btn>
        ))}
      />

      {tab === "Product assessment" && (
        <div className="space-y-3">
          <Banner
            tone="info"
            title={t(
              "প্রস্তুতকারকের দাবিগুলো যাচাই করা হয়েছে বলে ধরা হয়নি।",
              "Manufacturer claims are not treated as verified.",
            )}
          >
            {t(
              "বাঁ পাশের কলামের সবকিছু ১৫ পাতার Focuscom ডেটাশিট থেকে নেওয়া। যেখানে স্বাধীন মাপ পাওয়া গেছে, সেটা পাশে দেওয়া আছে। বিক্রেতার নিজের benchmark টেবিলে লেখা “Data from Focuscom Lab, actual performance may vary” — আর যেটুকু প্রকাশ্য তৃতীয় পক্ষের পরীক্ষার সাথে মিলিয়ে দেখা যায়, তাতে সেটা মোটের উপর সৎ। একজন supplier সম্পর্কে এটা জানা দরকারি।",
              "Everything in the left column comes from the 15-page Focuscom datasheet. Where an independent measurement exists it is shown beside it. The vendor's own benchmark table is marked “Data from Focuscom Lab, actual performance may vary” — and where it can be checked against public third-party testing, it is broadly honest, which is worth knowing about a supplier.",
            )}
          </Banner>

          <ChartFrame
            title={t(
              "Model অনুযায়ী token তৈরির গতি, বিক্রেতার নিজের টেবিল থেকে",
              "Token generation speed by model, from the vendor's own table",
            )}
            note={t(
              "Architecture অনুযায়ী ভাগ করা। এই ছকটাই পণ্যের কৌশল: sparse model উড়ে চলে, dense model হামাগুড়ি দেয়।",
              "Split by architecture. The pattern is the product strategy: sparse models fly, dense models crawl.",
            )}
            height={340}
            tableView={
              <DataTable
                rows={VENDOR_BENCH}
                maxHeight="auto"
                cols={[
                  { key: "m", label: t("Model", "Model"), get: (r) => r.model },
                  { key: "k", label: t("Architecture", "Architecture"), get: (r) => r.kind },
                  { key: "t", label: t("Token/সেকেন্ড (বিক্রেতা)", "Tokens/sec (vendor)"), get: (r) => num(r.vendorTokensPerSec, 2) },
                  { key: "i", label: t("স্বাধীন যাচাই", "Independent check"), get: (r) => r.independent ?? "—" },
                ]}
              />
            }
          >
            <GroupedBars
              data={bench}
              series={[
                { key: "moe", name: t("Sparse mixture-of-experts", "Sparse mixture-of-experts"), colour: SERIES[2] },
                { key: "dense", name: t("Dense", "Dense"), colour: SERIES[1] },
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
            <h3 className="text-sm font-semibold mb-3">{t("Specification, লাইন ধরে ধরে", "Specification, line by line")}</h3>
            <div className="scroll-x">
              <table className="data">
                <thead>
                  <tr>
                    <th scope="col">{t("বিষয়", "Item")}</th>
                    <th scope="col">{t("ডেটাশিট যা বলে", "Datasheet says")}</th>
                    <th scope="col">{t("আমাদের জন্য এর মানে", "What it means for us")}</th>
                    <th scope="col">{t("রায়", "Verdict")}</th>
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
                            {t(FLAG_LABEL[s.flag].bn, FLAG_LABEL[s.flag].en)}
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
                  {t(`Solution ${s.code}`, `Solution ${s.code}`)}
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
                <div>
                  <span className="dim font-semibold">{t("প্রথম ক্রেতা: ", "First buyer: ")}</span>
                  <span className="muted">{s.firstBuyer}</span>
                </div>
                <div className="mt-1.5">
                  <span className="dim font-semibold">{t("কেন: ", "Why: ")}</span>
                  <span className="muted">{s.why}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "Value & positioning" && (
        <div className="space-y-3">
          <Card>
            <h3 className="text-sm font-semibold mb-2">{t("আমরা কী দিই", "Value proposition")}</h3>
            <p className="text-base leading-relaxed">{VALUE_PROPOSITION.oneLine}</p>
            <div className="grid gap-3 sm:grid-cols-2 mt-4 text-sm">
              <div><span className="dim font-semibold">{t("কাদের জন্য ", "For ")}</span><span className="muted">{VALUE_PROPOSITION.for}</span></div>
              <div><span className="dim font-semibold">{t("যার বদলে ", "Unlike ")}</span><span className="muted">{VALUE_PROPOSITION.unlike}</span></div>
              <div><span className="dim font-semibold">{t("আমরা ", "We ")}</span><span className="muted">{VALUE_PROPOSITION.we}</span></div>
              <div><span className="dim font-semibold">{t("প্রমাণ ", "Proof ")}</span><span className="muted">{VALUE_PROPOSITION.proof}</span></div>
            </div>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold mb-2">{t("আমাদের অবস্থান", "Positioning")}</h3>
            <p className="text-base leading-relaxed mb-4">{POSITIONING.statement}</p>
            <ul className="muted text-sm space-y-2 list-disc pl-5 leading-relaxed">
              {POSITIONING.notThis.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <div className="mt-4 p-3 rounded-lg text-sm leading-relaxed" style={{ background: "var(--surface-2)" }}>
              <span className="font-semibold">{t("দাম প্রসঙ্গে: ", "On price: ")}</span>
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
              [t("শক্তি", "Strengths"), SWOT.strengths, "var(--good)"],
              [t("দুর্বলতা", "Weaknesses"), SWOT.weaknesses, "var(--warning)"],
              [t("সুযোগ", "Opportunities"), SWOT.opportunities, "var(--series-1)"],
              [t("হুমকি", "Threats"), SWOT.threats, "var(--critical)"],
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
          <h3 className="text-sm font-semibold mb-1">{t("অংশীদারত্বের কাঠামো", "Partnership structure")}</h3>
          <p className="dim text-xs mb-4 leading-relaxed">
            {t(
              "প্রথম purchase order-এর আগেই এই সবগুলো লিখিতভাবে ঠিক করে নিন। এখানকার প্রতিটি লাইন এমন কিছু, যা এখন মেটানো সস্তা আর দ্বিতীয় বছরে নিয়ে ঝগড়া করা ব্যয়বহুল।",
              "Agree all of this in writing before the first purchase order. Every line here is something that is cheap to settle now and expensive to argue about in year two.",
            )}
          </p>
          <DataTable
            rows={PARTNERSHIP}
            maxHeight="auto"
            cols={[
              { key: "t", label: t("বিষয়", "Topic"), get: (r) => r.topic },
              { key: "p", label: t("সুপারিশ", "Recommended position"), get: (r) => r.position },
            ]}
          />
        </Card>
      )}
    </div>
  );
}
