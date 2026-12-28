import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CookieConsentBanner } from "@/app/_components/cookie-consent";
import { I18nProviderWrapper } from "@/app/_components/i18n-provider-wrapper";
import { RootDocument } from "@/app/_components/root-document";
import { GoogleOAuthProvider } from "@/components/providers/google-oauth-provider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { defaultLocale, locales, type Locale } from "@/i18n/routing";
import { SessionProvider } from "@/lib/session/SessionContext";
import { Analytics } from "@vercel/analytics/next";
import { getMessages, setRequestLocale } from "next-intl/server";

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

async function LocaleProviders({
  params,
  children,
}: {
  params: Promise<{ locale: string }>;
  children: React.ReactNode;
}) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);

  // Pass the locale explicitly so next-intl does not re-detect it from headers.
  const messages = await getMessages({ locale });
  // A provider without `now` opts into dynamic rendering. Build time is safe:
  // no relative-time formatting reads it.
  const now = new Date();
  const isE2E = process.env.E2E_TEST === "true";

  return (
    <I18nProviderWrapper locale={locale} messages={messages} now={now}>
      <ThemeProvider>
        <GoogleOAuthProvider>
          <SessionProvider>
            <ErrorBoundary>{children}</ErrorBoundary>
          </SessionProvider>
        </GoogleOAuthProvider>
      </ThemeProvider>
      {!isE2E && <Analytics />}
      {!isE2E && <CookieConsentBanner />}
    </I18nProviderWrapper>
  );
}

// Prebuild only the default locale; the other locales render on first request
// and are then cached as ISR (`dynamicParams` defaults to true).
export function generateStaticParams() {
  return [{ locale: defaultLocale }];
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  return (
    <RootDocument locale={locales.includes(locale as Locale) ? locale : defaultLocale}>
      <Suspense>
        <LocaleProviders params={params}>{children}</LocaleProviders>
      </Suspense>
    </RootDocument>
  );
}
