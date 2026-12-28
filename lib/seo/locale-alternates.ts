import { defaultLocale, locales, type Locale } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo/site-url";

/**
 * Open Graph `og:locale` uses language_TERRITORY (underscore). Maps each route
 * `[locale]` segment so og:locale matches the page language and pairs with hreflang URLs.
 */
const OPEN_GRAPH_LOCALE_BY_ROUTE = {
  en: "en_US",
  am: "am_ET",
  ar: "ar_SA",
  bg: "bg_BG",
  bn: "bn_BD",
  ca: "ca_ES",
  cs: "cs_CZ",
  da: "da_DK",
  de: "de_DE",
  el: "el_GR",
  es: "es_ES",
  "es-419": "es_MX",
  et: "et_EE",
  fa: "fa_IR",
  fi: "fi_FI",
  fil: "fil_PH",
  fr: "fr_FR",
  gu: "gu_IN",
  he: "he_IL",
  hi: "hi_IN",
  hr: "hr_HR",
  hu: "hu_HU",
  id: "id_ID",
  it: "it_IT",
  ja: "ja_JP",
  kn: "kn_IN",
  ko: "ko_KR",
  lt: "lt_LT",
  lv: "lv_LV",
  ml: "ml_IN",
  mr: "mr_IN",
  ms: "ms_MY",
  nl: "nl_NL",
  no: "nb_NO",
  pl: "pl_PL",
  "pt-BR": "pt_BR",
  "pt-PT": "pt_PT",
  ro: "ro_RO",
  ru: "ru_RU",
  sk: "sk_SK",
  sl: "sl_SI",
  sr: "sr_RS",
  sv: "sv_SE",
  sw: "sw_KE",
  ta: "ta_IN",
  te: "te_IN",
  th: "th_TH",
  tr: "tr_TR",
  uk: "uk_UA",
  vi: "vi_VN",
  "zh-CN": "zh_CN",
  "zh-TW": "zh_TW",
} as const satisfies Record<Locale, string>;

export function toOpenGraphLocale(routeLocale: string): string {
  if (routeLocale in OPEN_GRAPH_LOCALE_BY_ROUTE) {
    return OPEN_GRAPH_LOCALE_BY_ROUTE[routeLocale as Locale];
  }
  return "en_US";
}

/**
 * Path for a locale + logical path, matching `localizedUrl` in `app/sitemap.ts`
 * (`localePrefix: "as-needed"` — default locale has no prefix).
 */
export function localizedPath(locale: string, path: string): string {
  const normalized = path === "" || path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  if (locale === defaultLocale) {
    return normalized;
  }
  return `/${locale}${normalized}`;
}

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

/**
 * Self-referencing canonical + full hreflang map for indexable localized pages.
 */
export function buildLocaleAlternates(
  locale: string,
  path: string,
): { canonical: string; languages: Record<string, string> } {
  const self = localizedPath(locale, path);
  const canonical = absoluteUrl(self);
  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[loc] = absoluteUrl(localizedPath(loc, path));
  }
  languages["x-default"] = absoluteUrl(localizedPath(defaultLocale, path));
  return { canonical, languages };
}

/**
 * Self-referencing canonical, full hreflang map, and Open Graph URL/locale fields
 * aligned to that canonical (absolute URL).
 */
export function buildLocaleSeo(
  routeLocale: string,
  path: string,
): {
  alternates: { canonical: string; languages: Record<string, string> };
  openGraphHref: { url: string; locale: string; alternateLocale: string[] };
} {
  const alternates = buildLocaleAlternates(routeLocale, path);
  const ogLocale = toOpenGraphLocale(routeLocale);
  const alternateLocale = locales.filter(l => l !== routeLocale).map(l => toOpenGraphLocale(l));
  return {
    alternates,
    openGraphHref: {
      url: alternates.canonical,
      locale: ogLocale,
      alternateLocale,
    },
  };
}
