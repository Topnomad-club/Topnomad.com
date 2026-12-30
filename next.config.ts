import type { NextConfig } from "next";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { LEGAL_PAGES } from "./data/gpt_legal";
import { canIndexDeployment, SITE_URL } from "./data/gpt_indexing";

// The project requires gpt_-prefixed new files. Hosting uses normal environment
// variables; this ignored local file provides the same configuration for development.
if (!process.env.VERCEL && existsSync("gpt_posthog.env.local")) loadEnvFile("gpt_posthog.env.local");

function posthogRewrites() {
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;
  if (!host || !process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN) return [];
  try {
    const origin = new URL(host);
    if (origin.protocol !== "https:" || !/^(eu|us)\.i\.posthog\.com$/.test(origin.hostname)) return [];
    const assets = origin.origin.replace(".i.posthog.com", "-assets.i.posthog.com");
    return [
      { source: "/gpt_beacon/static/:path*", destination: `${assets}/static/:path*` },
      { source: "/gpt_beacon/array/:path*", destination: `${assets}/array/:path*` },
      { source: "/gpt_beacon/:path*", destination: `${origin.origin}/:path*` },
    ];
  } catch { return []; }
}

const productionHost = { type: "host" as const, value: new URL(SITE_URL).hostname.replaceAll(".", "\\.") };
const noindex = [{ key: "X-Robots-Tag", value: "noindex, follow" }];

// No other site may put our forms in a frame, and browsers must not guess file types.
const security = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      { source: "/:path*", headers: security },
      { source: "/:path*", ...(canIndexDeployment() ? { missing: [productionHost] } : {}), headers: noindex },
      ...["/plan", "/services", "/tours"].map(source => ({ source, headers: noindex })),
      { source: "/campaigns/:slug/gallery", headers: noindex },
      ...["q", "country", "region", "min", "max", "sort", "budgetCurrency"].map(key => ({
        source: "/campaigns", has: [{ type: "query" as const, key }], headers: noindex,
      })),
    ];
  },
  async rewrites() {
    return [
      ...posthogRewrites(),
      ...(canIndexDeployment() ? [
        { source: "/robots.txt", has: [productionHost], destination: "/gpt_robots.txt" },
        { source: "/sitemap.xml", has: [productionHost], destination: "/gpt_sitemap.xml" },
      ] : []),
      { source: "/robots.txt", destination: "/gpt_robots_preview.txt" },
      { source: "/llms.txt", destination: "/gpt_llms.txt" },
      ...Object.entries(LEGAL_PAGES).map(([slug, page]) => ({ source: page.path, destination: `/campaigns/${slug}/gallery?gpt_view=legal` })),
      { source: "/enquire", destination: "/campaigns/gpt_plan/gallery?gpt_view=plan&gpt_legacy=enquire" },
      { source: "/services", destination: "/campaigns/gpt_services/gallery?gpt_view=services" },
      { source: "/services/:slug", destination: "/campaigns/:slug/gallery?gpt_view=service" },
      { source: "/plan", destination: "/campaigns/gpt_plan/gallery?gpt_view=plan" },
      { source: "/campaigns", destination: "/campaigns/gpt_trips/gallery?gpt_view=index" },
      { source: "/campaigns/:slug", destination: "/campaigns/:slug/gallery?gpt_view=trip" },
    ];
  },
  async redirects() {
    return [{ source: "/apply", destination: "/plan", permanent: false }, { source: "/trips", destination: "/campaigns", permanent: true }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [72, 76, 78, 80, 82, 86],
    deviceSizes: [390, 640, 768, 1024, 1280, 1440, 1920, 2560],
    imageSizes: [96, 160, 240, 320, 460, 560],
  },
  experimental: {
    useTypeScriptCli: false,
  },
};

export default nextConfig;
