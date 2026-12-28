import { absoluteUrl, localizedPath } from "@/lib/seo/locale-alternates";
import { SITE_URL } from "@/lib/seo/site-url";

const organization = {
  "@type": "Organization" as const,
  name: "LocalePack",
  "@id": `${SITE_URL}/#organization`,
};

export function buildGuideArticleJsonLd(input: {
  locale: string;
  articlePath: string;
  headline: string;
  datePublished: string;
  dateModified: string;
}) {
  const pageUrl = absoluteUrl(localizedPath(input.locale, input.articlePath));
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": pageUrl,
    headline: input.headline,
    inLanguage: input.locale,
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: organization,
    publisher: organization,
    url: pageUrl,
  };
}
