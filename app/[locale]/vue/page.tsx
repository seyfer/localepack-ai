import VueLandingPage from "@/components/vue/VueLandingPage";
import { generateLocaleStaticParams } from "@/i18n/routing";
import { generateBrowserBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { getTranslations, setRequestLocale } from "next-intl/server";

const PAGE_PATH = "/vue";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildPageMetadata({ locale, pageKey: "vue", path: PAGE_PATH });
}

export const generateStaticParams = generateLocaleStaticParams;

export default async function VuePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const breadcrumbList = generateBrowserBreadcrumbList("vue", {
    home: tBreadcrumbs("home"),
    browserLabel: tBreadcrumbs("browserLabels.vue"),
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbList) }}
      />
      <VueLandingPage />
    </>
  );
}
