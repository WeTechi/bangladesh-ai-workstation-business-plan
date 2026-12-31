import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/state/store";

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
    <html lang="bn" data-theme="light" suppressHydrationWarning>
      <head>
        {/*
          Baloo Da 2 for display, Hind Siliguri for text, JetBrains Mono for
          figures — the same stack as ghorardim.xyz, so Bangla conjuncts render
          properly rather than falling back to a system font that breaks them.
          Latin is covered by the same families, so a mixed sentence such as
          "EBITDA মাস ৭-এ positive" keeps one voice.
        */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Baloo+Da+2:wght@500;600;700&family=Hind+Siliguri:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
