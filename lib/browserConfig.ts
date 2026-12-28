export interface BrowserTechSection {
  /** Runtime i18n API, e.g. "chrome.i18n" */
  i18nApi: string;
  /** Full method call, e.g. "chrome.i18n.getMessage(\"appName\")" */
  apiCall: string;
  /** One-sentence description of how this browser's i18n format works */
  formatNote: string;
  /** Extra note for Chromium forks (Edge, Opera) referencing Chrome compat */
  chromiumCompatNote?: string;
  /** Extra note for store submission context */
  storeNote: string;
  /** Optional link to a related blog article */
  blogLink?: { href: string; label: string };
}

export interface PlatformNoteItem {
  heading: string;
  body: string;
}

/** Per-platform divergent content. Copy lives in `messages/*.json` under `browserConfig.<id>.platformNotes`. */
export interface PlatformNotes {
  title: string;
  intro: string;
  items: PlatformNoteItem[];
  gotcha: string;
}

export interface BrowserConfig {
  id: string;
  name: string;
  /** e.g. "Chrome extensions" */
  extensionTerm: string;
  /** e.g. "Chrome extension" (singular) */
  extensionTermSingular: string;
  /** e.g. "Chrome Web Store" */
  storeName: string;
  /** Path for this browser's landing page */
  path: string;
  /** Tagline for hero badge */
  badge: string;
  /** Hero heading fragment, e.g. "Chrome extensions" */
  heroHighlight: string;
  /** Comparison "Best for" cell */
  bestFor: string;
  /** Format note on pricing card */
  formatNote: string;
  /** Testimonial quote mentioning browser */
  testimonialQuote: string;
  /** Other browsers this page should cross-reference */
  otherBrowsers: { name: string; path: string }[];
  /** Browser-specific i18n technical content for the on-page SEO section */
  techSection: BrowserTechSection;
  /** Divergent per-platform notes, supplied by the message catalogue */
  platformNotes?: PlatformNotes;
}

const allBrowsers = [
  { id: "chrome", name: "Chrome", path: "/" },
  { id: "firefox", name: "Firefox", path: "/firefox" },
  { id: "edge", name: "Edge", path: "/edge" },
  { id: "opera", name: "Opera", path: "/opera" },
  { id: "safari", name: "Safari", path: "/safari" },
  { id: "nextjs", name: "Next.js", path: "/nextjs" },
];

function getOtherBrowsers(currentId: string) {
  return allBrowsers.filter(b => b.id !== currentId).map(({ name, path }) => ({ name, path }));
}

export const browserConfigs: Record<string, BrowserConfig> = {
  chrome: {
    id: "chrome",
    name: "Chrome",
    extensionTerm: "Chrome extensions",
    extensionTermSingular: "Chrome extension",
    storeName: "Chrome Web Store",
    path: "/",
    badge: "Purpose-built for Chrome extensions",
    heroHighlight: "Chrome extensions",
    bestFor: "Chrome extensions",
    formatNote: "Chrome extension format only. Max 500KB.",
    testimonialQuote:
      "Finally a tool that understands Chrome extension format. No more fixing broken placeholders after translation.",
    otherBrowsers: getOtherBrowsers("chrome"),
    techSection: {
      i18nApi: "chrome.i18n",
      apiCall: 'chrome.i18n.getMessage("appName")',
      formatNote:
        'Chrome extensions declare "default_locale" in manifest.json to enable i18n. The browser then reads locale strings from _locales/{locale}/messages.json at runtime. Each key has a "message" field, an optional "description" for context, and optional "placeholders" for dynamic values — all of which LocalePack understands natively.',
      storeNote:
        "The Chrome Web Store automatically displays your extension name and description in the visitor's locale when _locales/ contains their language folder.",
      blogLink: {
        href: "/guides/chrome-extension-i18n-locales-structure",
        label: "Learn the _locales format →",
      },
    },
  },
  firefox: {
    id: "firefox",
    name: "Firefox",
    extensionTerm: "Firefox add-ons",
    extensionTermSingular: "Firefox add-on",
    storeName: "Firefox Add-ons (AMO)",
    path: "/firefox",
    badge: "Purpose-built for Firefox add-ons",
    heroHighlight: "Firefox add-ons",
    bestFor: "Firefox add-ons",
    formatNote: "Firefox WebExtension format only. Max 500KB.",
    testimonialQuote:
      "Finally a tool that understands Firefox add-on format. No more fixing broken placeholders after translation.",
    otherBrowsers: getOtherBrowsers("firefox"),
    techSection: {
      i18nApi: "browser.i18n",
      apiCall: 'browser.i18n.getMessage("appName")',
      formatNote:
        'Firefox WebExtensions use the same messages.json format under _locales/. The "default_locale" field in manifest.json is required whenever the _locales/ directory exists — omitting it causes the add-on to be rejected. The browser.i18n API reads locale strings at runtime, with full support for $PLACEHOLDER$ substitution.',
      storeNote:
        "AMO (addons.mozilla.org) displays your add-on name and description in the reviewer's locale when _locales/ is present. Consistent translations across all locales improve store approval rates.",
      blogLink: {
        href: "/guides/firefox-webextensions-i18n-messages-json",
        label: "Firefox i18n deep-dive →",
      },
    },
  },
  edge: {
    id: "edge",
    name: "Edge",
    extensionTerm: "Edge extensions",
    extensionTermSingular: "Edge extension",
    storeName: "Microsoft Edge Add-ons",
    path: "/edge",
    badge: "Purpose-built for Edge extensions",
    heroHighlight: "Edge extensions",
    bestFor: "Edge extensions",
    formatNote: "Edge extension format only. Max 500KB.",
    testimonialQuote:
      "Finally a tool that understands Edge extension format. No more fixing broken placeholders after translation.",
    otherBrowsers: getOtherBrowsers("edge"),
    techSection: {
      i18nApi: "chrome.i18n",
      apiCall: 'chrome.i18n.getMessage("appName")',
      formatNote:
        "Microsoft Edge extensions use the identical Chromium i18n format — the same _locales/{locale}/messages.json structure as Chrome. If your extension already targets Chrome, the LocalePack output works for Edge without any modification.",
      chromiumCompatNote:
        "Edge is built on Chromium. Any _locales ZIP that works for Chrome will work for Edge as-is.",
      storeNote:
        "The Microsoft Edge Add-ons store reads _locales/ to display localized extension names and descriptions to users browsing the store in their language.",
      blogLink: {
        href: "/guides/chrome-extension-i18n-locales-structure",
        label: "Learn the Chromium i18n format →",
      },
    },
  },
  opera: {
    id: "opera",
    name: "Opera",
    extensionTerm: "Opera extensions",
    extensionTermSingular: "Opera extension",
    storeName: "Opera Addons",
    path: "/opera",
    badge: "Purpose-built for Opera extensions",
    heroHighlight: "Opera extensions",
    bestFor: "Opera extensions",
    formatNote: "Opera extension format only. Max 500KB.",
    testimonialQuote:
      "Finally a tool that understands Opera extension format. No more fixing broken placeholders after translation.",
    otherBrowsers: getOtherBrowsers("opera"),
    techSection: {
      i18nApi: "chrome.i18n",
      apiCall: 'chrome.i18n.getMessage("appName")',
      formatNote:
        "Opera extensions are built on the Chromium WebExtension platform — the same _locales/{locale}/messages.json structure as Chrome. The chrome.i18n API is available in Opera without modification, and LocalePack's ZIP output is drop-in compatible.",
      chromiumCompatNote:
        "Opera is built on Chromium. Any _locales ZIP that works for Chrome will work for Opera as-is.",
      storeNote:
        "The Opera Addons store serves users across many locales. A complete _locales/ folder significantly improves discoverability for non-English speaking users.",
      blogLink: {
        href: "/guides/chrome-extension-i18n-locales-structure",
        label: "Learn the Chromium i18n format →",
      },
    },
  },
  safari: {
    id: "safari",
    name: "Safari",
    extensionTerm: "Safari extensions",
    extensionTermSingular: "Safari extension",
    storeName: "App Store (Safari Extensions)",
    path: "/safari",
    badge: "Purpose-built for Safari extensions",
    heroHighlight: "Safari extensions",
    bestFor: "Safari extensions",
    formatNote: "Safari WebExtension format only. Max 500KB.",
    testimonialQuote:
      "Finally a tool that understands Safari extension format. No more fixing broken placeholders after translation.",
    otherBrowsers: getOtherBrowsers("safari"),
    techSection: {
      i18nApi: "browser.i18n",
      apiCall: 'browser.i18n.getMessage("appName")',
      formatNote:
        "Safari Web Extensions use the same WebExtension format as Chrome and Firefox — identical _locales/{locale}/messages.json structure. Apple adopted the standard format to make it easy to port existing extensions. The browser.i18n API is available in Safari Web Extensions, and LocalePack's output is fully compatible.",
      storeNote:
        "The Mac App Store and iOS App Store display your extension's localized name and description when _locales/ contains the user's language. App Store Connect respects the locale codes in your _locales/ folder.",
      blogLink: {
        href: "/guides/safari-web-extensions-localization",
        label: "Safari Web Extensions i18n notes →",
      },
    },
  },
};

browserConfigs["nextjs"] = {
  id: "nextjs",
  name: "Next.js",
  extensionTerm: "Next.js apps",
  extensionTermSingular: "Next.js app",
  storeName: "Vercel / self-hosted",
  path: "/nextjs",
  badge: "Purpose-built for next-intl & react-i18next",
  heroHighlight: "Next.js apps",
  bestFor: "Next.js / React i18n",
  formatNote: "next-intl, react-i18next, i18next, simple JSON. Max 500KB.",
  testimonialQuote:
    "Uploaded our next-intl messages.json and got back perfectly structured locale files in minutes.",
  otherBrowsers: getOtherBrowsers("nextjs"),
  techSection: {
    i18nApi: "next-intl / react-i18next",
    apiCall: 'useTranslations("key")',
    formatNote:
      "Next.js i18n uses nested JSON files under messages/ or locales/. LocalePack detects next-intl, react-i18next, and i18next formats automatically, preserves {variable} and {{variable}} placeholders, and handles ICU plural messages.",
    storeNote:
      "Deploy locale files to your messages/ or public/locales/ directory. next-intl reads from messages/{locale}.json by default.",
    blogLink: {
      href: "/guides/messages-json-format-explained",
      label: "Understand the messages.json format →",
    },
  },
};

// Generic configs for format-focused landing pages
browserConfigs["messages-json-translator"] = {
  id: "messages-json-translator",
  name: "WebExtension",
  extensionTerm: "browser extensions",
  extensionTermSingular: "browser extension",
  storeName: "browser extension stores",
  path: "/messages-json-translator",
  badge: "Placeholder-safe messages.json translator",
  heroHighlight: "messages.json",
  bestFor: "Any WebExtension format",
  formatNote: "Chrome, Firefox, Edge, Opera & Safari. Max 500KB.",
  testimonialQuote:
    "Finally a tool that actually understands messages.json format. Placeholders survive translation — no more manual fixes.",
  otherBrowsers: getOtherBrowsers("messages-json-translator"),
  techSection: {
    i18nApi: "chrome.i18n / browser.i18n",
    apiCall: 'getMessage("key")',
    formatNote:
      'The WebExtension messages.json format is used identically by Chrome, Firefox, Edge, Opera, and Safari. Each key defines a "message" string, an optional "description" that LocalePack uses as translation context, and optional "placeholders" for dynamic values like $USER$. LocalePack generates correct _locales/{locale}/messages.json files for all 5 browsers.',
    storeNote:
      "Chrome Web Store, AMO, Edge Add-ons, Opera Addons, and Mac App Store all read _locales/ to show localized extension names and descriptions to users in their language.",
    blogLink: {
      href: "/guides/messages-json-format-explained",
      label: "messages.json format explained →",
    },
  },
};

browserConfigs["webextension-localization"] = {
  id: "webextension-localization",
  name: "WebExtension",
  extensionTerm: "WebExtensions",
  extensionTermSingular: "WebExtension",
  storeName: "browser extension stores",
  path: "/webextension-localization",
  badge: "Chrome · Firefox · Edge · Safari · Opera",
  heroHighlight: "any browser extension",
  bestFor: "All WebExtension formats",
  formatNote: "Chrome, Firefox, Edge, Opera & Safari. Max 500KB.",
  testimonialQuote:
    "Works for all my extensions — Chrome, Firefox, and Edge. One upload, all formats covered.",
  otherBrowsers: getOtherBrowsers("webextension-localization"),
  techSection: {
    i18nApi: "chrome.i18n / browser.i18n",
    apiCall: 'getMessage("key")',
    formatNote:
      'WebExtensions store locale strings in _locales/{locale}/messages.json. Adding "default_locale" to manifest.json enables the i18n API. Chrome, Firefox, Edge, Opera, and Safari all use this same format — LocalePack handles the translation and correct folder structure for every browser in one order.',
    storeNote:
      "A complete _locales/ folder is required for your extension to display in users' languages across all browser extension stores. Each store reads the locale folder automatically.",
    blogLink: {
      href: "/guides/messages-json-format-explained",
      label: "messages.json format explained →",
    },
  },
};

export const defaultBrowserConfig = browserConfigs.chrome;
