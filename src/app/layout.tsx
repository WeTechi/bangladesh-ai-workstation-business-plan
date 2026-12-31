import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/state/store";

export const metadata: Metadata = {
  title: "Bangladesh AI Workstation — Business Plan & Financial Model",
  description:
    "Interactive 36-month financial model, pricing calculator and go-to-market plan for an enterprise AI solutions business in Bangladesh.",
};

/**
 * Applied before paint so a dark-mode reload never flashes white.
 *
 * This script is the ONLY thing that decides the theme at startup; the React
 * store reads the attribute back rather than consulting localStorage a second
 * time. When two places both decided it, they could disagree and the toggle
 * would report one theme while the page showed the other.
 *
 * ?theme=dark forces a theme for a shared link, a screenshot or a printout
 * without touching the viewer's saved preference.
 */
const THEME_BOOT = `
(function () {
  var t = null;
  try {
    var q = new URLSearchParams(location.search).get('theme');
    if (q === 'dark' || q === 'light') { t = q; }
    else {
      var saved = localStorage.getItem('bd-ai-wks-theme');
      if (saved === 'dark' || saved === 'light') { t = saved; }
    }
  } catch (e) {}
  document.documentElement.dataset.theme = t || 'light';
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
