import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { PageTransition } from "@/components/page-transition/PageTransition";
import { EnquiryProvider } from "@/components/enquiry/EnquiryProvider";
import { Analytics } from "@/components/analytics/Analytics";

/* ONE TYPEFACE NOW: RALEWAY, DISPLAY AND BODY.

   This reverses a standing instruction, so the history matters. The previous
   rule here read "Type is locked: Instrument Serif display, Raleway UI/body.
   Do not substitute (authority §29, BRIEF DQ1)." The client's own social
   media kit (Ozome Agency, Aug 2025) then specified something different:
   Raleway Bold as the PRIMARY typeface, with Maison Neue secondary, and the
   social artwork is sans throughout with no serif anywhere. Asked to resolve
   the conflict on 16 Sept, the client chose the kit — the site matches the
   Instagram grid rather than the other way round.

   Instrument Serif is therefore gone, not merely unused: leaving the import
   would keep shipping a font file nothing renders.

   MAISON NEUE IS NOT HERE, deliberately. The kit names it as the secondary
   face, but it is a commercial licence (Milieu Grotesque), not a Google
   font, and this project holds no licence for it. If one is bought it
   should be self-hosted via next/font/local and wired to --font-sans; until
   then Raleway carries both roles, which is what the kit's own "primary"
   designation asks for anyway.

   700 IS NEW. The kit specifies Raleway BOLD for display, and this file
   previously loaded 400/500/600 only — headings would otherwise have been
   synthesised by the browser, which fakes weight by smearing the outline. */
// Same Raleway family and weights, served locally so builds need no Google download.
const raleway = localFont({
  src: "../public/assets/gpt_raleway_variable.woff2",
  variable: "--font-raleway",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.topnomads.com"),
  title: "Top Nomads: Africa, handled.",
  description:
    "Curated travel across Africa. Tours, travel services and readiness training for tourism businesses. Every route researched, every stay booked, every detail checked.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Top Nomads: Africa, handled.",
    description:
      "Curated travel across Africa. Every route researched, every stay booked, every detail checked. Before any of it reaches you.",
    url: "/",
    siteName: "Top Nomads",
    images: [{ url: "/assets/topnomad_hero_image.png", width: 1088, height: 608 }],
    locale: "en_NG",
    type: "website",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/brand/mark-square.png", type: "image/png" },
    ],
    apple: "/brand/mark-square.png",
  },
};

export const viewport = {
  themeColor: "#f6f3ed",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={raleway.variable}
    >
      <body>
        {/* GA4-ready, not GA4-live — see components/analytics/Analytics.tsx.
            Renders nothing until NEXT_PUBLIC_GA_ID is set (.env.example),
            which it is not as of 16 Sept. Site-wide, not /start-only, so
            one env var covers every route once a property exists. */}
        <Analytics />
        <PageTransition>
          <EnquiryProvider>{children}</EnquiryProvider>
        </PageTransition>
      </body>
    </html>
  );
}
