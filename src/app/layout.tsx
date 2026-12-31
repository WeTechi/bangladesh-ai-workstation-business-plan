import type { Metadata } from "next";
import { Baloo_Da_2, Hind_Siliguri, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/state/store";

/**
 * Hind Siliguri for text, Baloo Da 2 for display, JetBrains Mono for figures —
 * the stack ghorardim.xyz uses, so Bangla conjuncts shape correctly instead of
 * falling back to a system font that breaks them.
 *
 * Loaded through next/font rather than a <link> to Google: the files are
 * self-hosted in the build, so the page needs no third-party request. That
 * removes the layout shift, and it also means a reader opening this plan is
 * not announced to anyone else.
 */
const text = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-text-src",
  display: "swap",
});

const display = Baloo_Da_2({
  subsets: ["bengali", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display-src",
  display: "swap",
});

const figure = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-figure-src",
  display: "swap",
});

export const metadata: Metadata = {
  title: "বাংলাদেশ AI Workstation — ব্যবসার পরিকল্পনা ও Financial Model",
  description:
    "বাংলাদেশে enterprise AI solutions ব্যবসার ৩৬ মাসের interactive financial model, pricing calculator ও go-to-market পরিকল্পনা।",
};

/**
 * Applied before paint, so a reload never flashes the wrong theme or the
 * wrong language.
 *
 * This script is the ONLY thing that decides either at startup; the React
 * store reads the attributes back rather than consulting localStorage a second
 * time. When two places both decided, they could disagree and a toggle would
 * report one state while the page showed the other.
 *
 * ?theme=dark and ?lang=en force a choice for a shared link, a screenshot or a
 * printout without touching the viewer's saved preference.
 *
 * Bangla is the default. The language is set on <html lang>, so the browser
 * also hyphenates, spell-checks and reads the page aloud correctly, and the
 * stylesheet can pick the matching font stack off the same attribute.
 */
const BOOT = `
(function () {
  var d = document.documentElement;
  var q;
  try { q = new URLSearchParams(location.search); } catch (e) {}

  var t = null;
  try {
    var qt = q && q.get('theme');
    if (qt === 'dark' || qt === 'light') { t = qt; }
    else {
      var saved = localStorage.getItem('bd-ai-wks-theme');
      if (saved === 'dark' || saved === 'light') { t = saved; }
    }
  } catch (e) {}
  d.dataset.theme = t || 'light';

  var l = null;
  try {
    var ql = q && q.get('lang');
    if (ql === 'bn' || ql === 'en') { l = ql; }
    else {
      var savedLang = localStorage.getItem('bd-ai-wks-lang');
      if (savedLang === 'bn' || savedLang === 'en') { l = savedLang; }
    }
  } catch (e) {}
  d.lang = l || 'bn';
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="bn"
      data-theme="light"
      className={`${text.variable} ${display.variable} ${figure.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
