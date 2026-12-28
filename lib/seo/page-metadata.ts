import type { Metadata } from "next";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { getTranslations } from "next-intl/server";

/**
 * Keys under `metadata.pages` in the message catalogue. Each entry must define
 * `title`, `description`, `ogTitle`, and `ogDescription` so no locale depends on
 * a runtime `has()` check — missing keys fall back to English via the deep merge
 * in `i18n/request.ts`.
 */
export type MetadataPageKey =
  | "home"
  | "firefox"
  | "edge"
  | "safari"
  | "opera"
  | "webextensionLocalization"
  | "messagesJsonTranslator"
  | "storeListing"
  | "nextjs"
  | "i18next"
  | "reactI18next"
  | "reactNative"
  | "vue";

const OG_IMAGE = {
  url: "/assets/logo.svg",
  alt: "LocalePack – AI Localization for Browser Extensions",
} as const;

/**
 * Builds a landing page's metadata from the message catalogue.
 *
 * Titles in the catalogue omit the trailing "| LocalePack" because the root
 * layout's `title.template` appends it. Open Graph fields are spelled out in
 * full (siteName/type/images) because a page-level `openGraph` object replaces
 * the parent object in Next.js rather than merging with it.
 */
export async function buildPageMetadata({
  locale,
  pageKey,
  path,
}: {
  locale: string;
  pageKey: MetadataPageKey;
  path: string;
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `metadata.pages.${pageKey}` });
  const { alternates, openGraphHref } = buildLocaleSeo(locale, path);

  return {
    title: t("title"),
    description: t("description"),
    alternates,
    openGraph: {
      title: t("ogTitle"),
      description: t("ogDescription"),
      siteName: "LocalePack",
      type: "website",
      images: [OG_IMAGE],
      ...openGraphHref,
    },
  };
}
