// The document shell (`<html>`, `<head>`, `<body>`) shared by the locale layout
// and the global 404. It takes the locale as a prop instead of reading it with
// `getLocale()`, which reads request headers and would force every route into
// dynamic rendering.
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { SITE_URL } from "@/lib/seo/site-url";

const GA_MEASUREMENT_ID = "G-XXXXXXXXXX";

// JSON-LD Structured Data
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "LocalePack",
      description:
        "AI-powered localization service for browser extensions. Translates messages.json into 52 languages.",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "LocalePack",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/assets/logo.svg`,
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#application`,
      name: "LocalePack",
      url: SITE_URL,
      description:
        "AI-powered localization service for browser extensions. Translates messages.json into 52 languages.",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      browserRequirements: "Requires JavaScript",
      offers: {
        "@type": "Offer",
        price: "9.99",
        priceCurrency: "USD",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          description: "Starting price per translation order",
        },
      },
      featureList: [
        "Chrome Extension Localization",
        "Firefox Add-on Localization",
        "Edge Extension Localization",
        "Safari Extension Localization",
        "Opera Extension Localization",
        "messages.json Translation",
        "52 Language Support",
        "Placeholder Preservation",
        "ZIP Download",
        "Parallel Processing",
        "One-Time Payment",
      ],
    },
  ],
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export function RootDocument({ locale, children }: { locale: string; children: React.ReactNode }) {
  const isE2E = process.env.E2E_TEST === "true";

  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {!isE2E && (
          <>
            <Script id="google-consent-default" strategy="beforeInteractive">
              {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('consent', 'default', {
              analytics_storage: 'denied',
              wait_for_update: 500,
            });
          `}
            </Script>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
            </Script>
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      </head>
      <body className="min-h-[100dvh] bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
