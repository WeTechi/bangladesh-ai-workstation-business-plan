import type { NextConfig } from "next";

/**
 * Two build modes.
 *
 * Default: a server build with the /api routes and SQLite persistence, for
 * running locally or self-hosting.
 *
 * STATIC_EXPORT=1: a fully static export for GitHub Pages, which cannot run a
 * server. The route handlers are not part of that build (the Pages workflow
 * moves them aside first), so Settings hides the save/load buttons and the app
 * keeps assumptions in localStorage only. Everything else is identical —
 * the whole model runs in the browser.
 *
 * basePath is required because Pages serves the site from a subdirectory,
 * /bangladesh-ai-workstation-business-plan, not from the domain root.
 */
const isStaticExport = process.env.STATIC_EXPORT === "1";
const rawBase = process.env.PAGES_BASE_PATH ?? "";
const basePath = rawBase && !rawBase.startsWith("/") ? `/${rawBase}` : rawBase;

const nextConfig: NextConfig = {
  ...(isStaticExport
    ? {
        output: "export" as const,
        basePath,
        assetPrefix: basePath || undefined,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {
        cacheComponents: true,
        partialPrefetching: true,
      }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  env: {
    NEXT_PUBLIC_STATIC_EXPORT: isStaticExport ? "1" : "",
  },
};

export default nextConfig;
