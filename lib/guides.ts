/**
 * Single source of truth for the developer guides.
 *
 * Lives here rather than inside `app/[locale]/guides/page.tsx` because the guide
 * index is no longer the only consumer: landing pages render `RelatedGuides`
 * blocks that need each guide's title and description. Keeping two copies of
 * that metadata would guarantee they drift.
 *
 * NOTE: this content is English-only, matching the guides themselves, which are
 * hard-coded English JSX. See `plan/seo/guides-translation-plan.md` — when the
 * guides are translated this array moves into the message catalogue.
 */
export interface Guide {
  slug: string;
  title: string;
  description: string;
  date: string;
  published: boolean;
  keywords: string[];
}

export const GUIDES: Guide[] = [
  {
    slug: "edge-addons-listing-localization",
    title: "Localizing your Edge Add-ons listing",
    description:
      "Why Partner Center shows only one listing language even when your package ships twenty, how __MSG_ manifest references drive language detection, and which listing fields Edge requires for every language versus just one.",
    date: "2026-08-08",
    published: true,
    keywords: [
      "edge add-ons listing localization",
      "partner center store listing language",
      "edge extension listing translation",
    ],
  },
  {
    slug: "firefox-amo-listing-localization",
    title: "Localizing your Firefox AMO listing",
    description:
      "How to localize an add-on listing on addons.mozilla.org: which fields can be translated, the 250-character summary ceiling and what it costs you in German and Russian, and the per-locale Developer Hub workflow.",
    date: "2026-08-08",
    published: true,
    keywords: [
      "AMO listing localization",
      "firefox add-on listing translation",
      "addons.mozilla.org localize listing",
    ],
  },
  {
    slug: "chrome-i18n",
    title: "chrome.i18n: the complete API reference",
    description:
      "All four chrome.i18n methods with exact signatures and return types: which are synchronous, which return promises, what getMessage() returns when it fails, and how browser.i18n differs in Firefox and Safari.",
    date: "2026-08-08",
    published: true,
    keywords: ["chrome.i18n", "chrome.i18n api", "chrome i18n getmessage", "browser.i18n"],
  },
  {
    slug: "chrome-extension-locale-codes",
    title: "Chrome extension locale codes: all 55",
    description:
      "Every locale code Chrome accepts as a _locales folder name, with language and native names, the underscore-vs-hyphen trap that makes pt-BR silently ignored, and how Chrome picks a locale at runtime.",
    date: "2026-08-08",
    published: true,
    keywords: [
      "chrome extension locale codes",
      "_locales folder names",
      "chrome supported locales",
      "pt_BR vs pt-BR",
    ],
  },
  {
    slug: "chrome-i18n-getmessage-returns-empty",
    title: "chrome.i18n.getMessage() returns empty",
    description:
      "getMessage() returns an empty string when a message is missing, and logs nothing at all. Every cause of the silent empty string, how to tell it apart from undefined, and how to confirm each one.",
    date: "2026-08-08",
    published: true,
    keywords: [
      "chrome.i18n.getMessage returns empty string",
      "getMessage empty",
      "chrome i18n not working",
    ],
  },
  {
    slug: "chrome-i18n-manifest-v3-service-worker",
    title: "chrome.i18n in MV3 service workers",
    description:
      "Synchronous getMessage() is an advantage in an MV3 service worker, not a problem — a common claim that gets this backwards. What actually breaks is the DOM, global-variable caching, localStorage and XMLHttpRequest.",
    date: "2026-08-08",
    published: true,
    keywords: ["chrome.i18n service worker", "chrome.i18n manifest v3", "i18n mv3 background"],
  },
  {
    slug: "wxt-i18n-messages-json",
    title: "WXT i18n: @wxt-dev/i18n and messages.json",
    description:
      "How @wxt-dev/i18n compiles YAML, JSON, JSONC, JSON5 and TOML message files into standard _locales/{lang}/messages.json — setup, nested keys, plurals, substitutions, type safety, and how to translate a WXT project.",
    date: "2026-08-08",
    published: true,
    keywords: ["wxt i18n", "@wxt-dev/i18n", "wxt localization", "wxt messages.json"],
  },
  {
    slug: "plasmo-i18n-locales",
    title: "Plasmo i18n: the locales/ folder gotcha",
    description:
      "Plasmo does not read _locales/ at the project root. The three paths it does accept, where default_locale actually lives, the alphabetical-default trap, and how to place a translated _locales ZIP correctly.",
    date: "2026-08-08",
    published: true,
    keywords: ["plasmo i18n", "plasmo locales", "plasmo messages.json", "plasmo localization"],
  },
  {
    slug: "crxjs-i18n",
    title: "Adding i18n to a CRXJS extension",
    description:
      "CRXJS ships no i18n helper and its docs have no i18n page. Here is the working pattern: put _locales under public/, declare default_locale in manifest.config.ts, and call chrome.i18n directly.",
    date: "2026-08-08",
    published: true,
    keywords: ["crxjs i18n", "crxjs localization", "crxjs messages.json", "vite extension i18n"],
  },
  {
    slug: "improve-ai-translation-quality-messages-json",
    title: "Improve AI translation quality in messages.json",
    description:
      "How to get accurate AI translations for your Chrome extension: write description fields that give the model context, define placeholders with examples, avoid string concatenation, and handle plurals, casing, and length expansion.",
    date: "2026-07-03",
    published: true,
    keywords: [
      "improve ai translation quality",
      "messages.json description field",
      "translate chrome.i18n placeholders",
      "chrome extension translation quality",
      "messages.json best practices",
    ],
  },
  {
    slug: "chrome-extension-localization-tools",
    title: "Best tools for Chrome extension localization",
    description:
      "An honest comparison of tools that translate Chrome extension messages.json files: LocalePack, Crowdin, Lokalise, Phrase, POEditor, Localazy, Weblate, and Localeship — setup overhead, pricing models, and placeholder safety.",
    date: "2026-07-03",
    published: true,
    keywords: [
      "chrome extension localization tools",
      "best tool to translate chrome extension",
      "messages.json translation tool",
      "chrome extension i18n tools",
    ],
  },
  {
    slug: "localepack-vs-localeship-chrome-store-listing",
    title: "LocalePack vs Localeship for Chrome Web Store Listing Translation",
    description:
      "Honest comparison of LocalePack and Localeship for Chrome Web Store listing translation. Both are pay-per-use tools — the key difference is that LocalePack also translates in-extension messages.json strings.",
    date: "2026-03-26",
    published: true,
    keywords: [
      "localeship alternative",
      "chrome web store listing translation tool",
      "localeship vs localepack",
      "cws listing translation no subscription",
    ],
  },
  {
    slug: "localepack-vs-poeditor-i18next-json",
    title: "LocalePack vs POEditor for i18next JSON",
    description:
      "Honest comparison of LocalePack and POEditor for i18next JSON translation. POEditor is a collaborative TMS with a string-count subscription and a free tier; LocalePack is upload → pay once → download.",
    date: "2026-03-25",
    published: true,
    keywords: [
      "poeditor alternative i18next",
      "poeditor alternative json translation",
      "i18next json translation without poeditor",
      "poeditor alternative no subscription",
    ],
  },
  {
    slug: "localepack-vs-phrase-nextjs-json",
    title: "LocalePack vs Phrase for Next.js JSON Translation",
    description:
      "Honest comparison of LocalePack and Phrase Strings for Next.js locale JSON translation. Phrase is a full TMS with per-seat subscription pricing; LocalePack is upload → pay once → download.",
    date: "2026-03-25",
    published: true,
    keywords: [
      "phrase alternative next.js localization",
      "phrase strings alternative json",
      "next.js json translation without phrase",
      "phrase alternative no subscription",
    ],
  },
  {
    slug: "localepack-vs-lokalise-chrome-extensions",
    title: "LocalePack vs Lokalise for Chrome Extensions",
    description:
      "Honest comparison of LocalePack and Lokalise for Chrome extension messages.json translation. Lokalise is a full TMS with team workflows and a monthly subscription; LocalePack is upload → pay once → download.",
    date: "2026-03-25",
    published: true,
    keywords: [
      "lokalise alternative chrome extension",
      "lokalise vs localepack",
      "chrome extension localization without lokalise",
      "lokalise alternative no subscription",
    ],
  },
  {
    slug: "localepack-vs-crowdin-messages-json",
    title: "LocalePack vs Crowdin for messages.json",
    description:
      "Honest comparison of LocalePack and Crowdin for browser extension messages.json translation. Crowdin is a full TMS with ongoing subscription; LocalePack is upload → pay once → download.",
    date: "2026-03-25",
    published: true,
    keywords: [
      "crowdin alternative messages.json",
      "crowdin alternative chrome extension",
      "messages.json translation without crowdin",
      "crowdin alternative no subscription",
    ],
  },
  {
    slug: "chrome-listing-automation",
    title: "Automate Chrome Web Store listing translations with a console script",
    description:
      "How to bulk-fill all 52 Chrome Web Store listing translations at once using a browser console script — no manual copy-paste per language.",
    date: "2026-03-24",
    published: true,
    keywords: [
      "chrome web store listing automation",
      "cws listing localization script",
      "chrome developer dashboard automation",
      "chrome store listing console script",
    ],
  },
  {
    slug: "browser-extension-i18n-without-tms",
    title: "Browser extension i18n without a TMS subscription",
    description:
      "Why Crowdin, Lokalise, and Phrase are overkill for most browser extension projects — and three real alternatives for indie developers who need to translate messages.json without a monthly subscription.",
    date: "2026-03-08",
    published: true,
    keywords: [
      "crowdin alternative extension",
      "lokalise alternative",
      "messages.json translator no account",
      "browser extension i18n",
    ],
  },
  {
    slug: "i18next-json-format-namespaces-plurals",
    title: "i18next JSON format: namespaces, {{placeholders}}, and _one/_other plurals",
    description:
      "A complete reference for the i18next JSON locale format — namespace files, double-brace {{placeholder}} syntax, _one/_other plural keys, nested objects, and how to structure your locales/ folder.",
    date: "2026-03-24",
    published: true,
    keywords: [
      "i18next JSON format",
      "i18next namespaces",
      "i18next _one _other",
      "react-i18next JSON",
    ],
  },
  {
    slug: "vue-i18n-locale-files-json-yaml-plurals",
    title: "vue-i18n locale files: JSON, YAML, pipe plurals, and {named} placeholders",
    description:
      "The vue-i18n locale file format — pipe-separated plurals, {named} placeholders, linked locale messages, YAML support, and SFC i18n blocks.",
    date: "2026-03-24",
    published: true,
    keywords: [
      "vue-i18n JSON",
      "vue-i18n pipe plurals",
      "vue-i18n placeholder",
      "vue localization",
    ],
  },
  {
    slug: "nextjs-i18n-next-intl-vs-react-i18next",
    title: "Next.js i18n: next-intl vs react-i18next vs i18next",
    description:
      "Practical comparison of the three leading Next.js i18n libraries — App Router support, file format, TypeScript safety, pluralization syntax, and when to pick each one.",
    date: "2026-03-07",
    published: true,
    keywords: [
      "next.js i18n",
      "next-intl vs react-i18next",
      "next.js app router i18n",
      "next-intl",
    ],
  },
  {
    slug: "msg-key-manifest-json",
    title: "__MSG_key__ in manifest.json explained",
    description:
      "How the __MSG_key__ substitution syntax works in Chrome and Firefox extension manifests: which fields support it, how Chrome resolves tokens at load time, and the pitfalls that cause silent failures or upload rejections.",
    date: "2026-03-06",
    published: true,
    keywords: [
      "__MSG_key__ manifest.json",
      "__MSG_appName__",
      "manifest.json i18n",
      "chrome extension name localization",
    ],
  },
  {
    slug: "validate-messages-json",
    title: "Validate messages.json before shipping",
    description:
      "How to catch every class of messages.json error before your users do: JSON syntax, missing required fields, missing keys across locales, malformed placeholder syntax, and manifest key mismatches.",
    date: "2026-03-06",
    published: true,
    keywords: [
      "validate messages.json",
      "messages.json linter",
      "_locales validation",
      "placeholder syntax",
    ],
  },
  {
    slug: "how-to-localize-chrome-extension",
    title: "How to localize a Chrome extension (complete guide)",
    description:
      "Step-by-step guide to adding i18n to a Chrome extension: _locales structure, default_locale, messages.json syntax, chrome.i18n.getMessage(), placeholder preservation, and how to test locale switching.",
    date: "2026-03-06",
    published: true,
    keywords: ["how to localize chrome extension", "_locales", "messages.json", "chrome.i18n"],
  },
  {
    slug: "messages-json-format-explained",
    title: "messages.json format explained (with placeholders)",
    description:
      "A complete reference for the WebExtension messages.json format: the message, description, and placeholders fields, $PLACEHOLDER$ syntax, $1 positional substitutions, and common mistakes.",
    date: "2026-02-21",
    published: true,
    keywords: ["messages.json", "placeholders", "$PLACEHOLDER$", "$1", "chrome.i18n"],
  },
  {
    slug: "chrome-extension-i18n-locales-structure",
    title: "Chrome extension i18n: _locales structure and default_locale",
    description:
      "How to set up the _locales folder, what default_locale does in manifest.json, and how Chrome picks the right messages.json at runtime.",
    date: "2026-02-21",
    published: true,
    keywords: ["_locales", "default_locale", "chrome extension i18n"],
  },
  {
    slug: "default-locale-rules-and-errors",
    title: "default_locale: rules and common errors",
    description:
      "Why default_locale is required when _locales exists, what happens when you omit it, and how to fix the most common manifest validation errors.",
    date: "2026-02-21",
    published: true,
    keywords: ["default_locale", "_locales", "manifest.json"],
  },
  {
    slug: "firefox-webextensions-i18n-messages-json",
    title: "Firefox WebExtensions i18n: messages.json reference",
    description:
      "Using browser.i18n in Firefox add-ons: the messages.json format, AMO localization requirements, and how to avoid common pitfalls on addons.mozilla.org.",
    date: "2026-02-21",
    published: true,
    keywords: ["firefox webextensions i18n", "browser.i18n", "AMO localization"],
  },
  {
    slug: "safari-web-extensions-localization",
    title: "Safari Web Extensions localization notes",
    description:
      "How Safari Web Extensions use the same messages.json/_locales format as Chrome and Firefox, and what to know for Mac App Store submission.",
    date: "2026-02-21",
    published: true,
    keywords: ["safari web extension localization", "messages.json safari"],
  },
  {
    slug: "store-listing-vs-in-extension-i18n",
    title: "Store listing localization vs in-extension i18n (Chrome + AMO pitfalls)",
    description:
      "The difference between localizing your Chrome Web Store listing and localizing in-extension strings — and the _MSG_ pattern that bridges them.",
    date: "2026-02-21",
    published: true,
    keywords: ["chrome web store listing localization", "AMO localization", "__MSG_"],
  },
];

const BY_SLUG = new Map(GUIDES.map(guide => [guide.slug, guide]));

/**
 * Resolve slugs to guides, preserving the given order and silently dropping
 * unknown or unpublished slugs.
 *
 * Dropping rather than throwing is deliberate: a typo in a landing page's
 * `relatedGuides` list should cost one missing card, not a crashed page. The
 * unit test in `test/lib/guides.test.ts` is what catches the typo instead.
 */
export function getGuides(slugs: readonly string[]): Guide[] {
  return slugs.map(slug => BY_SLUG.get(slug)).filter((g): g is Guide => Boolean(g?.published));
}

export function getGuide(slug: string): Guide | undefined {
  return BY_SLUG.get(slug);
}

/**
 * Which guides each landing page links to, keyed by route path.
 *
 * Deliberately one central map rather than a field on `browserConfig`: only 8 of
 * the 13 landing pages have a `browserConfig` entry, and splitting the lists
 * across two mechanisms makes the coverage question ("is every guide reachable
 * from a landing page?") unanswerable at a glance. `test/lib/guides.test.ts`
 * asserts that every slug here exists, that every landing route is present, and
 * that no guide is left orphaned.
 *
 * Picks are topical, not mechanical — a reader on `/safari` should see Safari and
 * format guides, not whatever happened to need a backlink.
 */
export const RELATED_GUIDES_BY_PAGE: Record<string, readonly string[]> = {
  "/": [
    "how-to-localize-chrome-extension",
    "chrome-i18n",
    "chrome-i18n-manifest-v3-service-worker",
    "chrome-extension-localization-tools",
    "localepack-vs-lokalise-chrome-extensions",
  ],
  "/firefox": [
    "firefox-webextensions-i18n-messages-json",
    "firefox-amo-listing-localization",
    "messages-json-format-explained",
    "chrome-extension-locale-codes",
    "browser-extension-i18n-without-tms",
  ],
  "/edge": [
    "chrome-extension-i18n-locales-structure",
    "edge-addons-listing-localization",
    "chrome-i18n",
    "chrome-extension-locale-codes",
    "validate-messages-json",
  ],
  "/opera": [
    "chrome-extension-i18n-locales-structure",
    "messages-json-format-explained",
    "chrome-extension-locale-codes",
    "default-locale-rules-and-errors",
  ],
  "/safari": [
    "safari-web-extensions-localization",
    "messages-json-format-explained",
    "store-listing-vs-in-extension-i18n",
    "chrome-extension-locale-codes",
  ],
  "/webextension-localization": [
    "messages-json-format-explained",
    "wxt-i18n-messages-json",
    "plasmo-i18n-locales",
    "crxjs-i18n",
  ],
  "/messages-json-translator": [
    "messages-json-format-explained",
    "validate-messages-json",
    "msg-key-manifest-json",
    "chrome-i18n-getmessage-returns-empty",
  ],
  "/store-listing": [
    "chrome-listing-automation",
    "store-listing-vs-in-extension-i18n",
    "firefox-amo-listing-localization",
    "edge-addons-listing-localization",
    "localepack-vs-localeship-chrome-store-listing",
  ],
  "/nextjs": [
    "nextjs-i18n-next-intl-vs-react-i18next",
    "i18next-json-format-namespaces-plurals",
    "localepack-vs-phrase-nextjs-json",
    "improve-ai-translation-quality-messages-json",
  ],
  "/i18next": [
    "i18next-json-format-namespaces-plurals",
    "nextjs-i18n-next-intl-vs-react-i18next",
    "localepack-vs-poeditor-i18next-json",
    "validate-messages-json",
  ],
  "/react-i18next": [
    "i18next-json-format-namespaces-plurals",
    "nextjs-i18n-next-intl-vs-react-i18next",
    "localepack-vs-poeditor-i18next-json",
    "improve-ai-translation-quality-messages-json",
  ],
  "/vue": [
    "vue-i18n-locale-files-json-yaml-plurals",
    "i18next-json-format-namespaces-plurals",
    "nextjs-i18n-next-intl-vs-react-i18next",
    "validate-messages-json",
  ],
  "/react-native": [
    "i18next-json-format-namespaces-plurals",
    "nextjs-i18n-next-intl-vs-react-i18next",
    "improve-ai-translation-quality-messages-json",
    "localepack-vs-crowdin-messages-json",
  ],
};

/** Guides for a landing page path, already resolved and order-preserved. */
export function getRelatedGuides(path: string): Guide[] {
  return getGuides(RELATED_GUIDES_BY_PAGE[path] ?? []);
}
