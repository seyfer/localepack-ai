import { defineRouting } from "next-intl/routing";

export const locales = [
  "en",
  "am",
  "ar",
  "bg",
  "bn",
  "ca",
  "cs",
  "da",
  "de",
  "el",
  "es",
  "es-419",
  "et",
  "fa",
  "fi",
  "fil",
  "fr",
  "gu",
  "he",
  "hi",
  "hr",
  "hu",
  "id",
  "it",
  "ja",
  "kn",
  "ko",
  "lt",
  "lv",
  "ml",
  "mr",
  "ms",
  "nl",
  "no",
  "pl",
  "pt-BR",
  "pt-PT",
  "ro",
  "ru",
  "sk",
  "sl",
  "sr",
  "sv",
  "sw",
  "ta",
  "te",
  "th",
  "tr",
  "uk",
  "vi",
  "zh-CN",
  "zh-TW",
] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
  /**
   * Scope NEXT_LOCALE to the whole site. Without this, next-intl's client
   * sync can set Path=/ru (derived from the URL when pathname is "/"),
   * so the cookie is not sent on /pricing etc. and middleware falls back
   * to Accept-Language — reverting the UI locale after navigation.
   */
  localeCookie: {
    path: "/",
  },
});

/**
 * Pre-render a page for every supported locale.
 * Import this as `generateStaticParams` in individual page files
 * instead of the layout to avoid exceeding Vercel's 2048 route limit.
 */
export function generateLocaleStaticParams() {
  return locales.map(locale => ({ locale }));
}
