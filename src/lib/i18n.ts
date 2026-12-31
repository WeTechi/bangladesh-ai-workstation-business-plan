/**
 * Two languages, one string at a time.
 *
 * The t(bn, en) signature is deliberately the same as lang.php's t() on
 * ghorardim.xyz, so the convention reads the same across both projects: the
 * Bangla comes first, because that is the one being checked.
 *
 * In Bangla mode everything is Bangla, digits included — the same rule the
 * ghorardim pages follow. Intl's "bn-BD" locale gives both the Bengali
 * numerals and the lakh/crore grouping (৭,৪৫,৪২৪ rather than 745,424), which
 * is how a figure is actually read here.
 *
 * Technical vocabulary stays in English inside a Bangla sentence — cash flow,
 * margin, EBITDA, pilot, AMC, break-even. Translating those would make the
 * plan harder to read, not easier, and it is how the words are used in a
 * Dhaka boardroom anyway.
 */

export type Lang = "bn" | "en";

export const LANGS: readonly Lang[] = ["bn", "en"] as const;

export function isLang(value: unknown): value is Lang {
  return value === "bn" || value === "en";
}

/** The name of each language, written in that language. */
export const LANG_NAME: Record<Lang, string> = {
  bn: "বাংলা",
  en: "English",
};

/**
 * Pick one of two strings. Bangla first.
 *
 *   const t = translator(lang);
 *   t("নগদ প্রবাহ", "Cash flow")
 */
export function translator(lang: Lang) {
  return function t(bn: string, en: string): string {
    return lang === "bn" ? bn : en;
  };
}

/** Pick one of two values of any type — a list of rows, a whole content set. */
export function pick<T>(lang: Lang, bn: T, en: T): T {
  return lang === "bn" ? bn : en;
}

/** Scenario names, used by the shell and by every section that compares them. */
export const SCENARIO_LABEL: Record<string, { bn: string; en: string }> = {
  conservative: { bn: "রক্ষণশীল", en: "Conservative" },
  base: { bn: "বেইস কেস", en: "Base Case" },
  optimistic: { bn: "আশাবাদী", en: "Optimistic" },
};

/**
 * Terms that appear on many screens. Defined once so "Gross profit" is never
 * translated two different ways on two different pages.
 *
 * Several stay in English in both columns on purpose: Revenue, EBITDA, Cash
 * flow, ROI. They are the words used in the room.
 */
export const TERM: Record<string, { bn: string; en: string }> = {
  revenue: { bn: "Revenue", en: "Revenue" },
  grossProfit: { bn: "Gross profit", en: "Gross profit" },
  ebitda: { bn: "EBITDA", en: "EBITDA" },
  netProfit: { bn: "নিট মুনাফা", en: "Net profit" },
  month: { bn: "মাস", en: "Month" },
  year: { bn: "বছর", en: "Year" },
  scenario: { bn: "Scenario", en: "Scenario" },
  never: { bn: "কখনো নয়", en: "Never" },
  none: { bn: "নেই", en: "None" },
  table: { bn: "টেবিল", en: "Table" },
  chart: { bn: "চার্ট", en: "Chart" },
};

/**
 * Sales-funnel stage names. The engine emits the English name; this maps it
 * for display, so the funnel can be read in Bangla without the engine knowing
 * anything about language.
 */
export const STAGE_BN: Record<string, string> = {
  "Lead": "Lead",
  "Qualified Prospect": "যাচাই করা prospect",
  "Discovery Meeting": "প্রথম আলোচনা",
  "Technical Demo": "Technical demo",
  "Pilot Proposal": "Pilot-এর প্রস্তাব",
  "Paid Pilot": "টাকা নিয়ে pilot",
  "Negotiation": "দরকষাকষি",
  "Contract Signed": "Contract সই",
  "Implementation": "Implementation",
  "Completed": "সম্পন্ন",
  "Annual Support": "বার্ষিক support",
};

export function stageName(name: string, lang: Lang): string {
  return lang === "bn" ? (STAGE_BN[name] ?? name) : name;
}
