import { defaultLocale } from "@/i18n/routing";
import { absoluteUrl, localizedPath } from "@/lib/seo/locale-alternates";
import { SITE_URL } from "@/lib/seo/site-url";

interface ListItemStructured {
  "@type": "ListItem";
  position: number;
  item: {
    "@id": string;
    name: string;
  };
}

interface BreadcrumbList {
  "@context": "https://schema.org";
  "@type": "BreadcrumbList";
  itemListElement: ListItemStructured[];
}

const BROWSER_LABELS: Record<string, string> = {
  chrome: "Chrome Extensions",
  firefox: "Firefox Add-ons",
  edge: "Edge Extensions",
  safari: "Safari Extensions",
  opera: "Opera Extensions",
  nextjs: "Next.js Apps",
  i18next: "i18next JSON",
  vue: "Vue.js Apps",
  "react-i18next": "react-i18next Apps",
  "react-native": "React Native Apps",
};

/**
 * Generate BreadcrumbList JSON-LD for a browser-specific landing page.
 * Produces: Home > {Browser} Localization
 */
export function generateBrowserBreadcrumbList(
  browserId: string,
  labels?: { home?: string; browserLabel?: string },
): BreadcrumbList {
  const browserLabel = BROWSER_LABELS[browserId] ?? "Extensions";
  const browserPath = browserId === "chrome" ? "" : `/${browserId}`;
  const homeName = labels?.home ?? "Home";
  const browserName = labels?.browserLabel ?? `${browserLabel} Localization`;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        item: {
          "@id": SITE_URL,
          name: homeName,
        },
      },
      {
        "@type": "ListItem",
        position: 2,
        item: {
          "@id": `${SITE_URL}${browserPath}`,
          name: browserName,
        },
      },
    ],
  };
}

/**
 * Generate BreadcrumbList JSON-LD for a blog article page.
 * Produces: Home > Blog > {Article Name}
 */
export function generateBlogArticleBreadcrumbList(
  articleName: string,
  articlePath: string,
  labels?: { home?: string; guides?: string },
  locale: string = defaultLocale,
): BreadcrumbList {
  const homeName = labels?.home ?? "Home";
  const guidesName = labels?.guides ?? "Guides";
  const homeId = absoluteUrl(localizedPath(locale, "/"));
  const guidesId = absoluteUrl(localizedPath(locale, "/guides"));
  const articleId = absoluteUrl(localizedPath(locale, articlePath));
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        item: {
          "@id": homeId,
          name: homeName,
        },
      },
      {
        "@type": "ListItem",
        position: 2,
        item: {
          "@id": guidesId,
          name: guidesName,
        },
      },
      {
        "@type": "ListItem",
        position: 3,
        item: {
          "@id": articleId,
          name: articleName,
        },
      },
    ],
  };
}

/**
 * Generate BreadcrumbList JSON-LD for a success-case article page.
 * Produces: Home > Success Cases > {Article Name}
 */
export function generateSuccessCaseBreadcrumbList(
  articleName: string,
  articlePath: string,
  labels?: { home?: string; successCases?: string },
  locale: string = defaultLocale,
): BreadcrumbList {
  const homeName = labels?.home ?? "Home";
  const successCasesName = labels?.successCases ?? "Success Cases";
  const homeId = absoluteUrl(localizedPath(locale, "/"));
  const successCasesId = absoluteUrl(localizedPath(locale, "/success-cases"));
  const articleId = absoluteUrl(localizedPath(locale, articlePath));
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        item: {
          "@id": homeId,
          name: homeName,
        },
      },
      {
        "@type": "ListItem",
        position: 2,
        item: {
          "@id": successCasesId,
          name: successCasesName,
        },
      },
      {
        "@type": "ListItem",
        position: 3,
        item: {
          "@id": articleId,
          name: articleName,
        },
      },
    ],
  };
}

/**
 * Generate BreadcrumbList JSON-LD for a simple top-level page.
 * Produces: Home > {Page Name}
 */
export function generatePageBreadcrumbList(
  pageName: string,
  pagePath: string,
  labels?: { home?: string },
): BreadcrumbList {
  const homeName = labels?.home ?? "Home";
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        item: {
          "@id": SITE_URL,
          name: homeName,
        },
      },
      {
        "@type": "ListItem",
        position: 2,
        item: {
          "@id": `${SITE_URL}${pagePath}`,
          name: pageName,
        },
      },
    ],
  };
}
