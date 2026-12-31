"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { useStore } from "@/state/store";
import { SCENARIO_IDS } from "@/lib/assumptions";
import { tkShort } from "@/lib/format";
import { LANG_NAME, type Lang } from "@/lib/i18n";
import type { ScenarioId } from "@/lib/types";

import ExecutiveOverview from "@/components/sections/ExecutiveOverview";
import BusinessStrategy from "@/components/sections/BusinessStrategy";
import MarketAnalysis from "@/components/sections/MarketAnalysis";
import InvestmentPlanning from "@/components/sections/InvestmentPlanning";
import FinancialProjection from "@/components/sections/FinancialProjection";
import RevenueForecast from "@/components/sections/RevenueForecast";
import ProfitAndLoss from "@/components/sections/ProfitAndLoss";
import CashFlow from "@/components/sections/CashFlow";
import RoiBreakeven from "@/components/sections/RoiBreakeven";
import PricingCalculator from "@/components/sections/PricingCalculator";
import SalesPipeline from "@/components/sections/SalesPipeline";
import RiskAnalysis from "@/components/sections/RiskAnalysis";
import BusinessRoadmap from "@/components/sections/BusinessRoadmap";
import Settings from "@/components/sections/Settings";

/**
 * Technical vocabulary stays in English inside the Bangla label — Cash Flow,
 * ROI, Break-even, Pricing, Pipeline. Translating those would make the nav
 * harder to scan, not easier, and it is how the words are used here anyway.
 */
const NAV = [
  { id: "overview", bn: "এক নজরে", en: "Executive Overview", group: "overview", C: ExecutiveOverview },
  { id: "strategy", bn: "ব্যবসার কৌশল", en: "Business Strategy", group: "overview", C: BusinessStrategy },
  { id: "market", bn: "বাজার বিশ্লেষণ", en: "Market Analysis", group: "overview", C: MarketAnalysis },
  { id: "investment", bn: "বিনিয়োগ পরিকল্পনা", en: "Investment Planning", group: "finance", C: InvestmentPlanning },
  { id: "projection", bn: "আর্থিক Projection", en: "Financial Projection", group: "finance", C: FinancialProjection },
  { id: "revenue", bn: "Revenue পূর্বাভাস", en: "Revenue Forecast", group: "finance", C: RevenueForecast },
  { id: "pl", bn: "লাভ ও ক্ষতি", en: "Profit & Loss", group: "finance", C: ProfitAndLoss },
  { id: "cash", bn: "Cash Flow", en: "Cash Flow", group: "finance", C: CashFlow },
  { id: "roi", bn: "ROI ও Break-even", en: "ROI & Break-even", group: "finance", C: RoiBreakeven },
  { id: "pricing", bn: "Pricing Calculator", en: "Pricing Calculator", group: "commercial", C: PricingCalculator },
  { id: "pipeline", bn: "Sales Pipeline", en: "Sales Pipeline", group: "commercial", C: SalesPipeline },
  { id: "risk", bn: "ঝুঁকি বিশ্লেষণ", en: "Risk Analysis", group: "plan", C: RiskAnalysis },
  { id: "roadmap", bn: "রোডম্যাপ", en: "Business Roadmap", group: "plan", C: BusinessRoadmap },
  { id: "settings", bn: "সেটিংস", en: "Settings", group: "plan", C: Settings },
] as const;

const GROUP_LABEL: Record<string, { bn: string; en: string }> = {
  overview: { bn: "সারসংক্ষেপ", en: "Overview" },
  finance: { bn: "অর্থ", en: "Finance" },
  commercial: { bn: "বাণিজ্যিক", en: "Commercial" },
  plan: { bn: "পরিকল্পনা", en: "Plan" },
};

const SCENARIO_LABEL: Record<ScenarioId, { bn: string; en: string }> = {
  conservative: { bn: "রক্ষণশীল", en: "Conservative" },
  base: { bn: "বেইস কেস", en: "Base Case" },
  optimistic: { bn: "আশাবাদী", en: "Optimistic" },
};

const GROUPS = ["overview", "finance", "commercial", "plan"] as const;
const IDS = NAV.map((n) => n.id) as readonly string[];

/**
 * The open section lives in the URL hash, so a page can be linked, bookmarked
 * and reloaded on the section somebody actually wants. The hash is an external
 * system, so it is read through useSyncExternalStore rather than mirrored into
 * state with an effect.
 */
function subscribeHash(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readHash(): string {
  const id = window.location.hash.replace(/^#/, "");
  return IDS.includes(id) ? id : "overview";
}

function serverHash(): string {
  return "overview";
}

export default function Page() {
  const active = useSyncExternalStore(subscribeHash, readHash, serverHash);
  const [navOpen, setNavOpen] = useState(false);
  const go = useCallback((id: string) => {
    window.location.hash = id;
    setNavOpen(false);
    window.scrollTo({ top: 0 });
  }, []);
  const { scenarioId, setScenarioId, projection, theme, toggleTheme, lang, setLang, t } =
    useStore();

  const current = NAV.find((n) => n.id === active) ?? NAV[0];
  const Body = current.C;

  return (
    <div className="min-h-screen flex" style={{ background: "var(--surface-0)" }}>
      {/* ----------------------------------------------------------- sidebar */}
      <aside
        className={`no-print fixed lg:sticky top-0 z-40 h-screen w-64 shrink-0 flex flex-col transition-transform lg:translate-x-0 ${
          navOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ background: "var(--surface-1)", borderRight: "1px solid var(--border)" }}
      >
        <div className="px-4 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <div className="display text-[1rem] font-semibold leading-tight">
            {t("বাংলাদেশ AI Workstation", "Bangladesh AI Workstation")}
          </div>
          <div className="dim text-xs mt-0.5">
            {t("ব্যবসার পরিকল্পনা ও financial model", "Business plan & financial model")}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
          {GROUPS.map((g) => (
            <div key={g}>
              <div className="dim text-[0.65rem] font-semibold uppercase tracking-wider px-3 mb-1.5">
                {t(GROUP_LABEL[g].bn, GROUP_LABEL[g].en)}
              </div>
              <div className="space-y-0.5">
                {NAV.filter((n) => n.group === g).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className="nav-item"
                    data-active={active === n.id}
                    onClick={() => go(n.id)}
                  >
                    {t(n.bn, n.en)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="px-4 py-3 text-[0.68rem] dim leading-relaxed" style={{ borderTop: "1px solid var(--border)" }}>
          {t(
            "প্রতিটি সংখ্যা Settings-এর assumption থেকে হিসাব করা। এই pages-এ কোনো সংখ্যা হাতে বসানো নয়।",
            "Every figure is computed from the assumptions in Settings. Nothing on these pages is a hardcoded number.",
          )}
        </div>
      </aside>

      {navOpen && (
        <div
          className="fixed inset-0 z-30 lg:hidden"
          style={{ background: "rgba(0,0,0,0.4)" }}
          onClick={() => setNavOpen(false)}
          aria-hidden
        />
      )}

      {/* -------------------------------------------------------------- main */}
      <div className="flex-1 min-w-0">
        <header
          className="no-print sticky top-0 z-20 flex flex-wrap items-center gap-2 px-4 lg:px-6 py-3"
          style={{ background: "var(--surface-1)", borderBottom: "1px solid var(--border)" }}
        >
          <button
            type="button"
            className="lg:hidden chip"
            onClick={() => setNavOpen((v) => !v)}
            aria-label={t("মেনু দেখান বা লুকান", "Toggle navigation")}
          >
            {t("মেনু", "Menu")}
          </button>

          <div className="display text-sm font-semibold mr-auto">
            {t(current.bn, current.en)}
          </div>

          <div
            className="flex rounded-lg overflow-hidden"
            style={{ border: "1px solid var(--border-strong)" }}
            role="group"
            aria-label={t("Scenario", "Scenario")}
          >
            {SCENARIO_IDS.map((id: ScenarioId) => (
              <button
                key={id}
                type="button"
                onClick={() => setScenarioId(id)}
                className="px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors"
                style={
                  scenarioId === id
                    ? { background: "var(--accent)", color: "#fff" }
                    : { background: "var(--surface-1)", color: "var(--text-secondary)" }
                }
                aria-pressed={scenarioId === id}
              >
                {t(SCENARIO_LABEL[id].bn, SCENARIO_LABEL[id].en)}
              </button>
            ))}
          </div>

          <span
            className="chip tnum whitespace-nowrap"
            title={t(
              "নির্বাচিত scenario-তে ৩৬ মাসের মোট revenue",
              "36-month revenue in the selected scenario",
            )}
          >
            {tkShort(projection.summary.revenueTotal)}
            {t(" / ৩৬ মাস", " / 36m")}
          </span>

          {/* One tap between the two languages, never a dropdown: there are
              only two, and the other one's own name is the clearest label. */}
          <button
            type="button"
            className="chip whitespace-nowrap"
            onClick={() => setLang(lang === "bn" ? "en" : ("bn" as Lang))}
            aria-label={t("Switch to English", "বাংলায় দেখুন")}
          >
            {lang === "bn" ? LANG_NAME.en : LANG_NAME.bn}
          </button>

          <button
            type="button"
            className="chip whitespace-nowrap"
            onClick={toggleTheme}
            aria-label={
              theme === "light"
                ? t("ডার্ক মোডে যান", "Switch to dark mode")
                : t("লাইট মোডে যান", "Switch to light mode")
            }
          >
            {theme === "light" ? t("ডার্ক", "Dark") : t("লাইট", "Light")}
          </button>
        </header>

        <main className="px-4 lg:px-6 py-6 max-w-[1500px]">
          <Body />
          <footer className="dim text-xs mt-10 pt-5 leading-relaxed" style={{ borderTop: "1px solid var(--border)" }}>
            {t(
              "এটি একটি পরিকল্পনার model, বাজার গবেষণা নয় — প্রতিটি assumption খোলাখুলি লেখা আছে। কোনো client, bank বা partner-কে কথা দেওয়ার আগে hardware-এর দাম, tax rate আর বাজার কত দাম নেবে তা যাচাই করে নিন।",
              "Illustrative business planning model. Assumptions are stated throughout and are not market research. Confirm the hardware cost, the tax rates and the local pricing tolerance before using any figure here in a commitment to a client, a lender or a partner.",
            )}
          </footer>
        </main>
      </div>
    </div>
  );
}
