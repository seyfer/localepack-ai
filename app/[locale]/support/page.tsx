import { Suspense } from "react";
import { generateLocaleStaticParams } from "@/i18n/routing";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { getTranslations, setRequestLocale } from "next-intl/server";

import SupportClient from "./support-client";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "support" });
  const { alternates, openGraphHref } = buildLocaleSeo(locale, "/support");
  return {
    title: t("title"),
    description:
      "Get help with LocalePack: how to upload messages.json, select languages, download your _locales ZIP, request a refund, or contact us at support@localepack.dev.",
    alternates,
    openGraph: {
      ...openGraphHref,
    },
  };
}

export const generateStaticParams = generateLocaleStaticParams;

export default async function SupportPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-8 w-32 animate-pulse rounded bg-muted" />
        </div>
      }
    >
      <SupportClient />
    </Suspense>
  );
}
