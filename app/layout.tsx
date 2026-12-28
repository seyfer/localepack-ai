import "./globals.css";

import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/lib/seo/site-url";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "LocalePack",
  title: {
    default: "Translate Chrome extension messages.json | LocalePack",
    template: "%s | LocalePack",
  },
  description:
    "Upload your messages.json, choose languages, and download a ready-to-ship _locales ZIP. Placeholder-safe, format-compliant AI translations. Pay once.",
  // No `keywords`: <meta name="keywords"> has been ignored by Google since 2009,
  // and plan/seo/seo.md explicitly rules it out. Target vocabulary belongs in
  // headings, body copy, and anchor text instead.
  authors: [{ name: "LocalePack" }],
  creator: "LocalePack",
  publisher: "LocalePack",
  category: "Developer Tools",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Translate Chrome extension messages.json | LocalePack",
    description:
      "Upload your messages.json, choose languages, and download a ready-to-ship _locales ZIP. Placeholder-safe, format-compliant AI translations. Pay once.",
    siteName: "LocalePack",
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    images: [
      {
        url: "/assets/logo.svg",
        alt: "LocalePack – AI Localization for Browser Extensions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Translate Chrome extension messages.json | LocalePack",
    description:
      "Upload your messages.json, choose languages, download a ready-to-ship _locales ZIP. Placeholder-safe. Pay once.",
    images: ["/assets/logo.svg"],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    apple: "/apple-icon.svg",
  },
};

export const viewport: Viewport = {
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

// Thin root layout. It renders no `<html>`/`<body>` and calls no request-time
// APIs (no `getLocale()`), so nothing here forces dynamic rendering app-wide.
// The document shell lives in `_components/root-document.tsx`, rendered by
// `[locale]/layout.tsx` and by the global 404 (`not-found.tsx`).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
