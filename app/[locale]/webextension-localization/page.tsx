import BrowserLandingPage from "@/components/landing/BrowserLandingPage";
import { generateLocaleStaticParams } from "@/i18n/routing";
import { generatePageBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { setRequestLocale } from "next-intl/server";

const PAGE_PATH = "/webextension-localization";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildPageMetadata({ locale, pageKey: "webextensionLocalization", path: PAGE_PATH });
}

export const generateStaticParams = generateLocaleStaticParams;

export default async function WebExtensionLocalizationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const breadcrumbList = generatePageBreadcrumbList(
    "WebExtension Localization Tool",
    "/webextension-localization",
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbList) }}
      />
      <BrowserLandingPage browserId="webextension-localization" />
    </>
  );
}
