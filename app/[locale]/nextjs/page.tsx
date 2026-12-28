import NextjsLandingPage from "@/components/nextjs/NextjsLandingPage";
import { generateLocaleStaticParams } from "@/i18n/routing";
import { generateBrowserBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { getTranslations, setRequestLocale } from "next-intl/server";

const PAGE_PATH = "/nextjs";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildPageMetadata({ locale, pageKey: "nextjs", path: PAGE_PATH });
}

const FAQ_KEYS = [
  "formats",
  "icuPlurals",
  "nestedJson",
  "placeholders",
  "pricing",
  "translationTime",
  "outputFormat",
  "browserExtensions",
] as const;

export const generateStaticParams = generateLocaleStaticParams;

export default async function NextjsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("nextjs.faq");
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const breadcrumbList = generateBrowserBreadcrumbList("nextjs", {
    home: tBreadcrumbs("home"),
    browserLabel: tBreadcrumbs("browserLabels.nextjs"),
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
      <NextjsLandingPage />
    </>
  );
}
