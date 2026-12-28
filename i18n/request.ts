import { getRequestConfig } from "next-intl/server";

import { routing, type Locale } from "./routing";

export { locales, defaultLocale, type Locale } from "./routing";

type MessageModule = Record<string, unknown> & { default?: Record<string, unknown> };

function getMessagesFromModule(module: MessageModule) {
  return module.default ?? module;
}

function localeToMessageFile(locale: string): string {
  const fileByLocale: Record<string, string> = {
    "es-419": "es_419",
    "pt-BR": "pt_BR",
    "pt-PT": "pt_PT",
    "zh-CN": "zh_CN",
    "zh-TW": "zh_TW",
  };

  return fileByLocale[locale] ?? locale;
}

function deepMerge(
  base: Record<string, unknown>,
  override: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(override)) {
    const baseVal = base[key];
    const overrideVal = override[key];
    if (
      typeof baseVal === "object" &&
      baseVal !== null &&
      !Array.isArray(baseVal) &&
      typeof overrideVal === "object" &&
      overrideVal !== null &&
      !Array.isArray(overrideVal)
    ) {
      result[key] = deepMerge(
        baseVal as Record<string, unknown>,
        overrideVal as Record<string, unknown>,
      );
    } else {
      result[key] = overrideVal;
    }
  }
  return result;
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale: string;

  try {
    locale = (await requestLocale) || routing.defaultLocale;
  } catch {
    locale = routing.defaultLocale;
  }

  if (!routing.locales.includes(locale as Locale)) {
    locale = routing.defaultLocale;
  }

  const englishModule = (await import("../messages/en.json")) as MessageModule;
  const enMessages = getMessagesFromModule(englishModule) as Record<string, unknown>;

  let messages: Record<string, unknown>;
  if (locale === routing.defaultLocale) {
    messages = enMessages;
  } else {
    try {
      const localeModule = (await import(
        `../messages/${localeToMessageFile(locale)}.json`
      )) as MessageModule;
      const localeMessages = getMessagesFromModule(localeModule) as Record<string, unknown>;
      messages = deepMerge(enMessages, localeMessages);
    } catch {
      messages = enMessages;
    }
  }

  return {
    locale,
    timeZone: "UTC",
    messages,
  };
});
