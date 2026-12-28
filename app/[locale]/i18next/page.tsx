import I18nextLandingPage from "@/components/i18next/I18nextLandingPage";
import { generateLocaleStaticParams } from "@/i18n/routing";
import { generateBrowserBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { getTranslations, setRequestLocale } from "next-intl/server";

const PAGE_PATH = "/i18next";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildPageMetadata({ locale, pageKey: "i18next", path: PAGE_PATH });
}

const FAQ_KEYS = [
  "namespaces",
  "plurals",
  "placeholders",
  "pricing",
  "translationTime",
  "outputFormat",
  "reactI18next",
  "browserExtensions",
] as const;

export const generateStaticParams = generateLocaleStaticParams;

export default async function I18nextPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("i18next.faq");
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const breadcrumbList = generateBrowserBreadcrumbList("i18next", {
    home: tBreadcrumbs("home"),
    browserLabel: tBreadcrumbs("browserLabels.i18next"),
  });
  const faqSchema = generateFaqSchema(
    FAQ_KEYS.map(key => ({
      question: t(`items.${key}.question`),
      answer: t(`items.${key}.answer`),
    })),
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbList) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
      <I18nextLandingPage />
    </>
  );
}
