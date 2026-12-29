import type { NextConfig } from "next";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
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

const nextConfig: NextConfig = {
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      { source: "/:path*", ...(canIndexDeployment() ? { missing: [productionHost] } : {}), headers: noindex },
      { source: "/plan", headers: noindex },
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
      { source: "/enquire", destination: "/campaigns/gpt_plan/gallery?gpt_view=plan&gpt_legacy=enquire" },
      { source: "/services", destination: "/campaigns/gpt_services/gallery?gpt_view=services" },
      { source: "/services/:slug", destination: "/campaigns/:slug/gallery?gpt_view=service" },
      { source: "/plan", destination: "/campaigns/gpt_plan/gallery?gpt_view=plan" },
      { source: "/campaigns", destination: "/campaigns/gpt_trips/gallery?gpt_view=index" },
      { source: "/campaigns/:slug", destination: "/campaigns/:slug/gallery?gpt_view=trip" },
    ];
  },
  async redirects() {
    return [
      { source: "/apply", destination: "/plan", permanent: false }, { source: "/trips", destination: "/campaigns", permanent: true },
      // Withdrawn campaigns: printed QR codes and shared links must still land somewhere useful.
      { source: "/campaigns/:slug(thailand-malaysia-singapore|thailand-cambodia-vietnam|seoul-thailand-retreat|seoul-thailand-qatar-retreat)/:rest*", destination: "/campaigns", permanent: false },
      { source: "/campaigns/canton-fair-2027/:rest*", destination: "/campaigns/china", permanent: false },
    ];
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
