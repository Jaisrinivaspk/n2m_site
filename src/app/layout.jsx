import { Archivo, Barlow_Condensed, Inter, JetBrains_Mono } from "next/font/google";
import { config, siteUrl, formattedAddress, real } from "@/lib/content";
import { MotionProvider } from "@/components/fx/MotionProvider";
import SmoothScroll from "@/components/fx/SmoothScroll";
import Grain from "@/components/fx/Grain";
import Nav from "@/components/chrome/Nav";
import Footer from "@/components/chrome/Footer";
import WhatsAppDock from "@/components/chrome/WhatsAppDock";
import "./globals.css";

/**
 * Display face. Archivo is an upright neo-grotesque that holds up at very
 * wide tracking, which is what the reference's headline treatment depends on.
 */
const display = Archivo({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-archivo",
  display: "swap",
});

/**
 * Kept only for the instrument cluster's dial numerals, which are drawn to a
 * photograph of a real gauge and should not follow the site's display face.
 */
const gauge = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono-face",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: config.seo.title,
    template: `%s | ${config.businessName}`,
  },
  description: config.seo.description,
  keywords: config.seo.keywords,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: config.businessName,
    title: config.seo.title,
    description: config.seo.description,
    images: [{ url: "/assets/logo.png", width: 456, height: 212, alt: config.businessName }],
  },
  twitter: {
    card: "summary_large_image",
    title: config.seo.title,
    description: config.seo.description,
  },
  icons: { icon: "/assets/logo.png", apple: "/assets/logo.png" },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: "#060608",
  colorScheme: "dark",
};

/** Local-business structured data so Google can surface hours, phone and services. */
function LocalBusinessSchema() {
  const addr = config.address;
  const schema = {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    name: config.businessName,
    description: config.seo.description,
    url: siteUrl(),
    telephone: config.phoneE164,
    image: `${siteUrl()}/assets/logo.png`,
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: real(addr.line1, undefined),
      addressLocality: addr.city,
      addressRegion: addr.state,
      postalCode: real(addr.pincode, undefined),
      addressCountry: "IN",
    },
    areaServed: { "@type": "City", name: "Chennai" },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en-IN"
      data-motion="lite"
      className={`${display.variable} ${gauge.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Marks JS as available so reveal start-states only apply when they can be undone. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js')`,
          }}
        />
        <LocalBusinessSchema />
      </head>
      <body>
        <MotionProvider>
          <SmoothScroll />
          <Grain />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-amber focus:px-4 focus:py-2 focus:font-semibold focus:text-black"
          >
            Skip to content
          </a>
          <Nav />
          <main id="main">{children}</main>
          <Footer />
          <WhatsAppDock />
        </MotionProvider>
      </body>
    </html>
  );
}
