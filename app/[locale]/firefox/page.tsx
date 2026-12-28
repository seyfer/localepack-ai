import BrowserLandingPage from "@/components/landing/BrowserLandingPage";
import { generateLocaleStaticParams } from "@/i18n/routing";
import { browserConfigs } from "@/lib/browserConfig";
import { generateBrowserBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { getTranslations, setRequestLocale } from "next-intl/server";

const PAGE_PATH = "/firefox";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildPageMetadata({ locale, pageKey: "firefox", path: PAGE_PATH });
}

const FAQ_KEYS = [
  "fileFormat",
  "placeholders",
  "pricing",
  "translationTime",
  "fileStorage",
  "supportedLanguages",
] as const;
export const generateStaticParams = generateLocaleStaticParams;

export default async function FirefoxLandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("faq");
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const breadcrumbList = generateBrowserBreadcrumbList("firefox", {
    home: tBreadcrumbs("home"),
    browserLabel: tBreadcrumbs("browserLabels.firefox"),
  });
  const { extensionTermSingular, storeName } = browserConfigs.firefox;
  const faqSchema = generateFaqSchema(
    FAQ_KEYS.map(key => ({
      question: t(`items.${key}.question`, { extensionTermSingular, storeName }),
      answer: t(`items.${key}.answer`, { extensionTermSingular, storeName }),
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
      <BrowserLandingPage browserId="firefox" />
    </>
  );
}
