import type { NextConfig } from "next";
import { canIndexDeployment, SITE_URL } from "./data/gpt_indexing";

const productionHost = { type: "host" as const, value: new URL(SITE_URL).hostname.replaceAll(".", "\\.") };
const noindex = [{ key: "X-Robots-Tag", value: "noindex, follow" }];

// PostHog reverse proxy: /ingest/* is forwarded to the region in NEXT_PUBLIC_POSTHOG_HOST.
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
const posthogRewrites = posthogHost ? [
  { source: "/ingest/static/:path*", destination: `${posthogHost.replace(".i.posthog.com", "-assets.i.posthog.com")}/static/:path*` },
  { source: "/ingest/array/:path*", destination: `${posthogHost.replace(".i.posthog.com", "-assets.i.posthog.com")}/array/:path*` },
  { source: "/ingest/:path*", destination: `${posthogHost}/:path*` },
] : [];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // PostHog's API paths end in a slash. The first redirect below keeps trailing-slash removal for every other path.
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
      ...posthogRewrites,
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
      { source: "/:first((?!ingest(?:/|$))[^/]+)/:rest*/", destination: "/:first/:rest*", permanent: true },
      { source: "/apply", destination: "/plan", permanent: false }, { source: "/trips", destination: "/campaigns", permanent: true },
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
