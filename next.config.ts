import type { NextConfig } from "next";

/* Image pipeline — authority §5, §41, §42.
 *
 * The PNGs in public/assets are GENERATION MASTERS (0.9–3.0 MB), not delivery
 * files. "A 1600px master should not automatically mean every mobile visitor
 * downloads 1600px."
 *
 * Quality is set per-image at the call site rather than globally, because §42
 * asks for the smallest file that still preserves skin, fabric, wood, water
 * and optical detail — which is not one number for a portrait of fabric and a
 * wide landscape. Every value used anywhere in the build must be listed here.
 */
const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/campaigns",
        destination: "/gpt_campaigns/gpt_index",
      },
      {
        source: "/campaigns/:gpt_slug",
        destination: "/gpt_campaigns/:gpt_slug",
      },
    ];
  },
  async redirects() {
    return [{ source: "/trips", destination: "/campaigns", permanent: true }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [72, 76, 78, 80, 82, 86],
    deviceSizes: [390, 640, 768, 1024, 1280, 1440, 1920, 2560],
    imageSizes: [96, 160, 240, 320, 460, 560],
  },
};

export default nextConfig;
