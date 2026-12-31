/** BDT and number formatting. One place, so the whole dashboard agrees. */

import type { Lang } from "./i18n";

/**
 * The current display language, set once per render pass by StoreProvider
 * before any child renders.
 *
 * A module-level value rather than a parameter on every call: these four
 * functions are used several hundred times across fourteen sections, and
 * threading a language argument through all of them would add noise to every
 * line without making anything safer. The provider sets it above the tree and
 * a language change re-renders everything, so a render never reads a stale
 * value.
 */
let LANG: Lang = "en";

export function setFormatLang(lang: Lang): void {
  LANG = lang;
}

const PLAIN_EN = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
/** bn-BD gives Bengali numerals AND lakh/crore grouping: ৭,৪৫,৪২৪. */
const PLAIN_BN = new Intl.NumberFormat("bn-BD", { maximumFractionDigits: 0 });

/** Bengali numerals for a figure that is already a formatted string. */
const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export function bnDigits(text: string): string {
  return text.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

function digits(value: number, dp: number): string {
  const locale = LANG === "bn" ? "bn-BD" : "en-US";
  return value.toLocaleString(locale, {
    minimumFractionDigits: dp,
    maximumFractionDigits: dp,
  });
}

/**
 * English mode uses "Tk" rather than the taka sign, because the dashboard is
 * printed, exported to PDF and pasted into decks where the glyph cannot be
 * relied on. Bangla mode uses ৳ — Hind Siliguri is loaded there and carries
 * it, and "Tk" inside a Bangla sentence reads badly.
 */
export function tk(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const v = Math.round(value);
  const abs = Math.abs(v);
  if (LANG === "bn") {
    const body = `৳ ${PLAIN_BN.format(abs)}`;
    return v < 0 ? `-${body}` : body;
  }
  const body = `Tk ${PLAIN_EN.format(abs)}`;
  return v < 0 ? `-${body}` : body;
}

/** Compact form for chart axes and tight KPI cards: Tk 12.4L / ৳ ১২.৪ লাখ. */
export function tkShort(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const sign = value < 0 ? "-" : "";
  const v = Math.abs(value);
  if (LANG === "bn") {
    const unit = (n: number, dp: number, word: string) =>
      `${sign}৳ ${bnDigits(n.toFixed(dp))} ${word}`;
    if (v >= 1e7) return unit(v / 1e7, 2, "কোটি");
    if (v >= 1e5) return unit(v / 1e5, 1, "লাখ");
    if (v >= 1e3) return unit(v / 1e3, 0, "হাজার");
    return `${sign}৳ ${bnDigits(v.toFixed(0))}`;
  }
  if (v >= 1e7) return `${sign}Tk ${(v / 1e7).toFixed(2)}Cr`;
  if (v >= 1e5) return `${sign}Tk ${(v / 1e5).toFixed(1)}L`;
  if (v >= 1e3) return `${sign}Tk ${(v / 1e3).toFixed(0)}k`;
  return `${sign}Tk ${v.toFixed(0)}`;
}

export function num(value: number, dp = 0): string {
  if (!Number.isFinite(value)) return "—";
  return digits(value, dp);
}

export function pct(value: number, dp = 1): string {
  if (!Number.isFinite(value)) return "—";
  const body = value.toFixed(dp);
  return LANG === "bn" ? `${bnDigits(body)}%` : `${body}%`;
}

export function monthLabel(month: number | null): string {
  if (month === null) {
    return LANG === "bn" ? "৩৬ মাসের মধ্যে নয়" : "Not within the projection";
  }
  return LANG === "bn" ? `মাস ${bnDigits(String(month))}` : `Month ${month}`;
}

/** Bengali month abbreviations, matching the engine's English MONTH_NAMES. */
const MONTH_BN: Record<string, string> = {
  Jan: "জানু", Feb: "ফেব", Mar: "মার্চ", Apr: "এপ্রি", May: "মে", Jun: "জুন",
  Jul: "জুলা", Aug: "আগ", Sep: "সেপ", Oct: "অক্টো", Nov: "নভে", Dec: "ডিসে",
};

/**
 * A month row's own label ("Jan 2027"), rendered in the current language.
 * The engine stores it in English because the engine does no presentation;
 * this converts it rather than making the engine language-aware.
 */
export function rowLabel(label: string): string {
  if (LANG !== "bn") return label;
  return bnDigits(label.replace(/^[A-Za-z]{3}/, (m) => MONTH_BN[m] ?? m));
}

/** "Year 2" / "বছর ২" */
export function yearLabel(n: number): string {
  return LANG === "bn" ? `বছর ${bnDigits(String(n))}` : `Year ${n}`;
}

/** Compact month reference used in tables: "M7" / "মাস ৭" */
export function monthShort(n: number | null, neverText: string): string {
  if (n === null) return neverText;
  return LANG === "bn" ? `মাস ${bnDigits(String(n))}` : `M${n}`;
}
