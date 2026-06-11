import type { Metadata, Viewport } from "next";
import { Syne, DM_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { businessSchema, faqSchema, websiteSchema } from "@/lib/structuredData";
import { Analytics } from "@/components/Analytics";

const syne = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-dm",
  display: "swap",
});

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://inidetowash.netlify.app";
const GTAG = process.env.NEXT_PUBLIC_GTAG_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Inideto Wash — Mobile Car Wash Marketplace in Abuja",
  description:
    "Inideto Wash is Abuja's premium mobile car wash. We come to your home, office or estate. Book online in minutes. Serving Kubwa, Gwarinpa, Wuse, Jabi, Jahi, Wuye, Maitama, Asokoro, Lugbe, Gudu and more.",
  keywords: [
    "mobile car wash Abuja", "car wash Kubwa", "car detailing Abuja",
    "car wash home service Abuja", "Inideto Wash", "car wash Gwarinpa",
    "car wash Maitama", "car wash Wuse", "premium car wash Nigeria",
  ],
  authors: [{ name: "Inideto Wash" }],
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.png", apple: "/favicon.png" },
  openGraph: {
    title: "Inideto Wash — Mobile Car Wash Marketplace in Abuja",
    description:
      "We come to you. Professional mobile car wash at your home, office or estate. Serving all major areas in Abuja. Book in minutes.",
    url: SITE,
    type: "website",
    locale: "en_NG",
    images: [{ url: "/images/topbanner.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/images/topbanner.png"] },
  verification: { google: "xgXay24r5EYX9Z3R75slmVcV2ykG7pAj8ULuIrXsdl4" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1a472a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${syne.variable} ${dmSans.variable}`}>
      <head>
        {[businessSchema, faqSchema, websiteSchema].map((schema, i) => (
          <script
            key={i}
            type="application/ld+json"
            // Structured data is static and trusted — safe to inline.
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
      </head>
      <body>
        <a href="#formMain" className="skip-link">
          Skip to booking
        </a>
        {children}
        <Analytics />
        {GTAG && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GTAG}`}
              strategy="afterInteractive"
            />
            <Script id="gtag-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GTAG}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
