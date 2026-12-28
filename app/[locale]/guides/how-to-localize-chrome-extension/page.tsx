import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/how-to-localize-chrome-extension" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "How to localize a Chrome extension (complete guide)",
    description:
      "A complete step-by-step guide to Chrome extension localization: manifest setup, _locales structure, messages.json format, chrome.i18n API, __MSG_ keys, testing, and translating to 52 languages.",
    alternates,
    openGraph: {
      title: "How to localize a Chrome extension (complete guide)",
      description:
        "Step-by-step: manifest setup, _locales structure, messages.json, chrome.i18n API, testing, and translating to 52 languages.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function HowToLocalizeAChromeExtension({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "How to localize a Chrome extension (complete guide)",
    datePublished: "2026-03-06",
    dateModified: "2026-03-06",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "How to localize a Chrome extension (complete guide)",
    ARTICLE_PATH,
    undefined,
    locale,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbList) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd) }}
      />
      <div className="section-container py-12 md:py-16">
        <div className="max-w-2xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/guides" className="hover:text-foreground transition-colors">
              Guides
            </Link>
            <span>/</span>
            <span className="text-foreground">How to localize a Chrome extension</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-06" className="text-sm text-muted-foreground block mb-4">
              March 6, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              How to localize a Chrome extension (complete guide)
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Chrome&rsquo;s built-in i18n system is surprisingly capable — but easy to get wrong
              the first time. This guide covers everything: manifest setup,{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
              folder structure,{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                messages.json
              </code>{" "}
              format, the{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">chrome.i18n</code>{" "}
              API, localizing your manifest strings, testing, and translating to every language the
              Chrome Web Store supports.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Overview */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How Chrome extension i18n works
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome provides a first-party i18n API through the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n
                </code>{" "}
                namespace. When you enable it, Chrome automatically selects the right locale for
                each user based on their browser language, with a fallback to your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                if their language is not available.
              </p>
              <p className="text-muted-foreground mb-4">The system has three moving parts:</p>
              <ol className="list-decimal space-y-2 pl-6 text-muted-foreground">
                <li>
                  A{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    default_locale
                  </code>{" "}
                  field in{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    manifest.json
                  </code>{" "}
                  that tells Chrome which language your source strings are written in.
                </li>
                <li>
                  A{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                  folder containing one subfolder per language, each with a{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    messages.json
                  </code>{" "}
                  file.
                </li>
                <li>
                  The{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    chrome.i18n.getMessage()
                  </code>{" "}
                  API call (in JS) and{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    __MSG_key__
                  </code>{" "}
                  substitution tokens (in manifests and CSS) for reading strings at runtime.
                </li>
              </ol>
              <p className="text-muted-foreground mt-4">
                All three must be in place before any strings will load. Let&rsquo;s set them up one
                at a time.
              </p>
            </section>

            {/* Step 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 1: add{" "}
                <code className="text-xl bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                to manifest.json
              </h2>
              <p className="text-muted-foreground mb-4">
                Open your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>{" "}
                and add the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                field. Its value is the locale code of the language your source strings are written
                in — almost always{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">"en"</code>:
              </p>
              <CodeBlock>{`{
  "manifest_version": 3,
  "name": "__MSG_appName__",
  "description": "__MSG_appDescription__",
  "version": "1.0.0",
  "default_locale": "en",
  "action": {
    "default_title": "__MSG_actionTitle__",
    "default_popup": "popup.html"
  }
}`}</CodeBlock>
              <Callout type="info">
                Notice that{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">name</code>,{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  description
                </code>
                , and{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_title
                </code>{" "}
                all use the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                pattern. This tells Chrome to substitute the localized string from{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                at load time. The Chrome Web Store also reads these to display your extension name
                and description in the user&rsquo;s language.
              </Callout>
              <Callout type="warning">
                <strong>Required pairing:</strong>{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                and the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                folder must both be present or both absent. Chrome rejects the extension at load
                time if only one exists.
              </Callout>
            </section>

            {/* Step 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 2: create the{" "}
                <code className="text-xl bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder structure
              </h2>
              <p className="text-muted-foreground mb-4">
                At the root of your extension (next to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>
                ), create a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                directory. Inside it, create one subfolder per language, each containing a single{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                file:
              </p>
              <CodeBlock>{`my-extension/
├── manifest.json
├── background.js
├── popup.html
├── popup.js
└── _locales/
    ├── en/
    │   └── messages.json   ← default_locale (your source strings)
    ├── de/
    │   └── messages.json
    ├── fr/
    │   └── messages.json
    ├── es/
    │   └── messages.json
    └── pt_BR/
        └── messages.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The folder names must match Chrome&rsquo;s supported locale codes exactly —
                including underscore casing for regional variants (e.g.{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt_BR</code> not{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt-BR</code>).
                Chrome silently ignores folders with unrecognised names, so a typo means the locale
                never loads.
              </p>
              <p className="text-muted-foreground mt-3">
                Commonly used locale codes:{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">en</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">de</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">fr</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">es</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">it</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt_BR</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt_PT</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">ja</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">ko</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">zh_CN</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">zh_TW</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">ru</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">ar</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">hi</code>. See{" "}
                <Link
                  href="/guides/chrome-extension-i18n-locales-structure"
                  className="text-primary hover:underline"
                >
                  the complete locale code list
                </Link>
                .
              </p>
            </section>

            {/* Step 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 3: write your source{" "}
                <code className="text-xl bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>
              </h2>
              <p className="text-muted-foreground mb-4">
                Every string your extension displays lives in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/en/messages.json
                </code>{" "}
                (your default locale). Each entry is a key with at minimum a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">message</code>{" "}
                field. An optional{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  description
                </code>{" "}
                provides context for translators:
              </p>
              <CodeBlock>{`{
  "appName": {
    "message": "Tab Manager Pro",
    "description": "The extension's name as shown in the Chrome Web Store."
  },
  "appDescription": {
    "message": "Organize your browser tabs with one click.",
    "description": "Short description for the Chrome Web Store listing."
  },
  "actionTitle": {
    "message": "Open Tab Manager",
    "description": "Tooltip for the browser action button."
  },
  "welcomeMessage": {
    "message": "Welcome, $NAME$!",
    "description": "Greeting shown to the user on first open.",
    "placeholders": {
      "name": {
        "content": "$1",
        "example": "Alex"
      }
    }
  },
  "tabCount": {
    "message": "You have $COUNT$ tabs open.",
    "description": "Tab count label in the popup.",
    "placeholders": {
      "count": {
        "content": "$1",
        "example": "12"
      }
    }
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">A few rules to know:</p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground mt-3">
                <li>
                  Keys are case-sensitive and must match what you pass to{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    getMessage()
                  </code>
                  .
                </li>
                <li>
                  Placeholders like{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$NAME$</code>{" "}
                  are substituted at runtime. The{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">content</code>{" "}
                  value <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$1</code>{" "}
                  means &ldquo;the first argument passed to{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    getMessage()
                  </code>
                  &rdquo;.
                </li>
                <li>
                  The{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    description
                  </code>{" "}
                  field is never shown to users — it&rsquo;s purely a hint for translators. Write
                  useful notes here, especially for short strings like button labels.
                </li>
                <li>
                  Every key that exists in your{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    default_locale
                  </code>{" "}
                  file must also exist in all other locale files. Missing keys fall back to the
                  default locale silently, but it&rsquo;s best to keep them in sync.
                </li>
              </ul>
              <p className="text-muted-foreground mt-4">
                For a deeper reference on the format including all placeholder syntax options, see{" "}
                <Link
                  href="/guides/messages-json-format-explained"
                  className="text-primary hover:underline"
                >
                  messages.json format explained
                </Link>
                .
              </p>
            </section>

            {/* Step 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 4: use{" "}
                <code className="text-xl bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n.getMessage()
                </code>{" "}
                in your code
              </h2>
              <p className="text-muted-foreground mb-4">
                In any JavaScript context (background service worker, popup, content script, options
                page), call{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n.getMessage(key)
                </code>{" "}
                to retrieve a localized string:
              </p>
              <CodeBlock>{`// popup.js

// Simple string
document.getElementById("title").textContent =
  chrome.i18n.getMessage("appName");

// With placeholder substitution
const name = "Alex";
document.getElementById("greeting").textContent =
  chrome.i18n.getMessage("welcomeMessage", [name]);

// With multiple placeholders
const count = openTabs.length.toString();
document.getElementById("tabCount").textContent =
  chrome.i18n.getMessage("tabCount", [count]);`}</CodeBlock>
              <Callout type="info">
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  getMessage()
                </code>{" "}
                returns an empty string{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">""</code> if the
                key does not exist in any locale file — not an error. This can cause silent UI
                issues. Consider a wrapper that throws in development:
                <CodeBlock>{`function t(key, subs) {
  const msg = chrome.i18n.getMessage(key, subs);
  if (!msg && process.env.NODE_ENV === "development") {
    throw new Error(\`Missing i18n key: \${key}\`);
  }
  return msg;
}`}</CodeBlock>
              </Callout>
              <p className="text-muted-foreground mt-4">
                You can also use the API to detect the browser UI language for custom logic:
              </p>
              <CodeBlock>{`// Get the browser's display language, e.g. "en-US"
const uiLocale = chrome.i18n.getUILanguage();

// Get the user's accept-language list (returns an array)
chrome.i18n.getAcceptLanguages((languages) => {
  console.log(languages); // ["en-US", "fr", "de"]
});`}</CodeBlock>
            </section>

            {/* Step 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 5: use{" "}
                <code className="text-xl bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                in manifest.json and CSS
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome supports a special substitution syntax outside of JavaScript — the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                pattern. Chrome replaces these tokens at extension load time (not at runtime).
              </p>
              <p className="text-muted-foreground mb-4">
                <strong>In manifest.json:</strong> Use it for any string field that Chrome reads
                before your JS runs — name, description, action titles, and context menu items:
              </p>
              <CodeBlock>{`{
  "name": "__MSG_appName__",
  "description": "__MSG_appDescription__",
  "action": {
    "default_title": "__MSG_actionTitle__"
  },
  "commands": {
    "toggle": {
      "description": "__MSG_commandToggleDescription__"
    }
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                <strong>In CSS files</strong> (loaded via{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  content_scripts
                </code>
                ), you can use the same pattern in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">content</code>{" "}
                properties:
              </p>
              <CodeBlock>{`/* content.css */
.my-extension-tooltip::after {
  content: "__MSG_tooltipText__";
}`}</CodeBlock>
              <Callout type="warning">
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                substitution does <strong>not</strong> work in HTML files or in JavaScript. In HTML,
                use JS to set{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  textContent
                </code>{" "}
                after load. In JS, use{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  chrome.i18n.getMessage()
                </code>{" "}
                directly.
              </Callout>
            </section>

            {/* Step 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 6: test your localization
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome does not switch languages mid-session — it reads the locale at extension load
                time. To test a specific locale:
              </p>
              <ol className="list-decimal space-y-3 pl-6 text-muted-foreground">
                <li>
                  Open Chrome settings ({" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    chrome://settings/languages
                  </code>
                  ) and move your target language to the top of the list (or set it as the display
                  language).
                </li>
                <li>Restart Chrome so the new UI language takes effect.</li>
                <li>
                  Load your unpacked extension from{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    chrome://extensions
                  </code>
                  . Chrome will now load strings from the matching{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                  subfolder.
                </li>
                <li>
                  If no matching locale folder exists, Chrome falls back to your{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    default_locale
                  </code>{" "}
                  strings.
                </li>
              </ol>
              <Callout type="info">
                For rapid iteration, a faster approach is to use the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">--lang</code>{" "}
                flag when launching Chrome from the terminal:{" "}
                <CodeBlock>{`# macOS
/Applications/Google\\ Chrome.app/Contents/MacOS/Google\\ Chrome --lang=de

# Linux
google-chrome --lang=ja

# Windows (PowerShell)
& "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --lang=fr`}</CodeBlock>
                This overrides the display language for that Chrome instance without changing your
                system settings.
              </Callout>
            </section>

            {/* Step 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 7: translate to other languages
              </h2>
              <p className="text-muted-foreground mb-4">
                Once your source{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/en/messages.json
                </code>{" "}
                is final, you need a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                for each target language with the same keys and translated{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">message</code>{" "}
                values. Placeholder tokens (
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$NAME$</code>)
                must be preserved exactly — they are not translatable.
              </p>
              <p className="text-muted-foreground mb-4">
                A correctly translated{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/de/messages.json
                </code>{" "}
                for the example above would look like:
              </p>
              <CodeBlock>{`{
  "appName": {
    "message": "Tab Manager Pro",
    "description": "The extension's name as shown in the Chrome Web Store."
  },
  "appDescription": {
    "message": "Organisiere deine Browser-Tabs mit einem Klick.",
    "description": "Short description for the Chrome Web Store listing."
  },
  "actionTitle": {
    "message": "Tab-Manager öffnen",
    "description": "Tooltip for the browser action button."
  },
  "welcomeMessage": {
    "message": "Willkommen, $NAME$!",
    "description": "Greeting shown to the user on first open.",
    "placeholders": {
      "name": {
        "content": "$1",
        "example": "Alex"
      }
    }
  },
  "tabCount": {
    "message": "Du hast $COUNT$ Tabs geöffnet.",
    "description": "Tab count label in the popup.",
    "placeholders": {
      "count": {
        "content": "$1",
        "example": "12"
      }
    }
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Three things to verify in every translated file:
              </p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground mt-3">
                <li>All keys from the source file are present (no missing keys).</li>
                <li>
                  All placeholder tokens (
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$NAME$</code>,{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$COUNT$</code>)
                  are present in the translated{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">message</code>{" "}
                  string.
                </li>
                <li>
                  The{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    placeholders
                  </code>{" "}
                  object is copied verbatim from the source — its contents are never translated.
                </li>
              </ul>
            </section>

            {/* Common mistakes */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Common mistakes</h2>
              <div className="space-y-4">
                <div className="rounded-lg border border-border bg-card p-4">
                  <p className="font-medium mb-1">
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                    exists but{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      default_locale
                    </code>{" "}
                    is missing
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Chrome refuses to load the extension with:{" "}
                    <em>&ldquo;Manifest file is invalid&rdquo;</em>. Both must exist together.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                  <p className="font-medium mb-1">Wrong locale folder name casing</p>
                  <p className="text-sm text-muted-foreground">
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt-BR</code> or{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">ptBR</code>{" "}
                    instead of{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_BR</code>.
                    Chrome silently ignores the folder — the locale never loads and users see your
                    default language.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                  <p className="font-medium mb-1">
                    Translated file is missing keys from the source
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Missing keys fall back to the{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      default_locale
                    </code>{" "}
                    silently. The extension still loads, but some strings will appear in the wrong
                    language — hard to catch without testing each locale.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                  <p className="font-medium mb-1">
                    Placeholder token dropped or renamed in translation
                  </p>
                  <p className="text-sm text-muted-foreground">
                    If a translator removes{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$NAME$</code>{" "}
                    from the translated message string, the substitution silently disappears from
                    the UI. Always verify placeholders are present in every translated message.
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                  <p className="font-medium mb-1">
                    Using{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      __MSG_key__
                    </code>{" "}
                    in HTML or JS
                  </p>
                  <p className="text-sm text-muted-foreground">
                    The token substitution only works in{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      manifest.json
                    </code>{" "}
                    and CSS files. In HTML, it renders literally as the string{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      __MSG_appName__
                    </code>
                    .
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-4">
                  <p className="font-medium mb-1">Invalid JSON in a translated file</p>
                  <p className="text-sm text-muted-foreground">
                    A single syntax error (missing comma, trailing comma, unescaped quote) in any{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      messages.json
                    </code>{" "}
                    file causes Chrome to fail loading that locale silently. Validate JSON before
                    shipping — use{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      JSON.parse()
                    </code>{" "}
                    in the browser console or a CI JSON lint step.
                  </p>
                </div>
              </div>
            </section>

            {/* What the complete ZIP looks like */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What a complete localized extension looks like
              </h2>
              <p className="text-muted-foreground mb-4">
                After translating to five languages, your extension folder looks like:
              </p>
              <CodeBlock>{`my-extension/
├── manifest.json
├── background.js
├── popup.html
├── popup.js
├── options.html
├── icons/
│   └── icon128.png
└── _locales/
    ├── en/
    │   └── messages.json   ← source (English)
    ├── de/
    │   └── messages.json
    ├── fr/
    │   └── messages.json
    ├── es/
    │   └── messages.json
    ├── ja/
    │   └── messages.json
    └── pt_BR/
        └── messages.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                When you submit to the Chrome Web Store, include the entire{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder in your ZIP. The Store automatically displays your extension name and
                description in the visitor&rsquo;s language, improving discoverability for
                non-English speakers.
              </p>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Skip the manual translation step
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Once your source{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                is ready, LocalePack translates it into up to 52 languages, preserves every{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                token, and delivers a ready-to-extract{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                with correctly named folders. Upload, pay once, download — no subscription, no
                platform setup.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my extension →
              </Link>
            </section>

            {/* Back to Guides */}
            <div className="pt-4">
              <Link
                href="/guides"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Back to Guides
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// --- Small components used only in this article ---

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="bg-muted/50 border border-border rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed text-foreground">
      <code>{children}</code>
    </pre>
  );
}

function Callout({ type, children }: { type: "info" | "warning"; children: React.ReactNode }) {
  const styles =
    type === "warning"
      ? "border-amber-500/30 bg-amber-500/5 text-amber-900 dark:text-amber-200"
      : "border-primary/30 bg-primary/5 text-foreground";
  return (
    <div className={`my-4 rounded-lg border px-4 py-3 text-sm leading-relaxed ${styles}`}>
      {children}
    </div>
  );
}
