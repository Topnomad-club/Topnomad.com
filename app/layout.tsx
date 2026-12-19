import HomeShortcut from "@/components/gpt_HomeShortcut";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import PageTransitionProvider from "@/components/gpt_PageTransitionProvider";
import "./globals.css";
import { Analytics } from "@/components/gpt_analytics/gpt_Analytics";
import { CtaTracker } from "@/components/gpt_analytics/gpt_CtaTracker";
import { JsonLd } from "@/components/gpt_seo/gpt_JsonLd";
import { organizationJsonLd } from "@/data/gpt_seo";
import { SITE_URL } from "@/data/gpt_indexing";

const raleway = localFont({
  src: "./fonts/gpt_raleway_variable.woff2",
  variable: "--font-raleway",
  display: "swap",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Top Nomads | Tourism concierge, trips and travel, handled",
  description:
    "Visas, stays, drivers and the details between, planned around you.",
  icons: { icon: "/brand/gpt_mark_square.png" },
};

export const viewport: Viewport = {
  themeColor: "#f6f3ed",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={raleway.variable}>
      <body><Analytics /><CtaTracker /><JsonLd data={organizationJsonLd} /><PageTransitionProvider>{children}</PageTransitionProvider><HomeShortcut /></body>
    </html>
  );
}
