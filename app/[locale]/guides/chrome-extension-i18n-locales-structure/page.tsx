import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/chrome-extension-i18n-locales-structure" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "Chrome extension i18n: _locales structure and default_locale",
    description:
      "How to set up the _locales folder, what default_locale does in manifest.json, how Chrome picks the right messages.json at runtime, and how to use __MSG_key__ in your manifest.",
    alternates,
    openGraph: {
      title: "Chrome extension i18n: _locales structure and default_locale",
      description:
        "How to set up the _locales folder, what default_locale does in manifest.json, and how Chrome picks the right messages.json at runtime.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function ChromeExtensionI18nLocalesStructure({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "Chrome extension i18n: _locales structure and default_locale",
    datePublished: "2026-02-21",
    dateModified: "2026-02-21",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "Chrome extension i18n: _locales structure and default_locale",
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
            <span className="text-foreground">Chrome extension i18n</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-02-21" className="text-sm text-muted-foreground block mb-4">
              February 21, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Chrome extension i18n: _locales structure and default_locale
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Chrome&rsquo;s i18n system is built around two things: the{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
              folder and the{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                default_locale
              </code>{" "}
              field in{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                manifest.json
              </code>
              . Once both are in place, the{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">chrome.i18n</code>{" "}
              API activates and your extension becomes locale-aware. Here is exactly how to set it
              up from scratch.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 1: declare default_locale in manifest.json
              </h2>
              <p className="text-muted-foreground mb-4">
                Add{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                to your manifest. Its value is the locale code of the language your source strings
                are written in — almost always{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">"en"</code>:
              </p>
              <CodeBlock>{`{
  "manifest_version": 3,
  "name": "__MSG_appName__",
  "description": "__MSG_appDescription__",
  "version": "1.0.0",
  "default_locale": "en"
}`}</CodeBlock>
              <Callout type="warning">
                <strong>Required pairing:</strong> If you create a{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                directory,{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                is mandatory. Conversely, if you declare{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                without a{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                folder, Chrome will also error. Both must exist together.
              </Callout>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 2: create the _locales folder structure
              </h2>
              <p className="text-muted-foreground mb-4">
                Each locale gets its own subfolder named after its locale code. Inside each folder
                is exactly one file:{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>
                .
              </p>
              <CodeBlock>{`my-extension/
├── manifest.json
├── background.js
├── popup.html
└── _locales/
    ├── en/
    │   └── messages.json   ← matches default_locale
    ├── de/
    │   └── messages.json
    ├── fr/
    │   └── messages.json
    ├── ja/
    │   └── messages.json
    └── pt_BR/
        └── messages.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The folder name must match the locale code exactly — including underscore casing
                (e.g.{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt_BR</code>, not{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt-BR</code> or{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">ptBR</code>).
                Chrome silently ignores folders with unrecognised names.
              </p>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Chrome&rsquo;s allowed locale codes
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome accepts a specific list of locale codes. These are the most commonly used:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {LOCALE_TABLE.map(({ code, language }) => (
                  <div key={code} className="flex items-center gap-2 text-sm">
                    <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-xs shrink-0">
                      {code}
                    </code>
                    <span className="text-muted-foreground truncate">{language}</span>
                  </div>
                ))}
              </div>
              <p className="text-muted-foreground mt-4 text-sm">
                The full list is available in the{" "}
                <span className="font-medium text-foreground">
                  Chrome Extensions developer documentation
                </span>{" "}
                under &ldquo;Supported locales.&rdquo; LocalePack generates folder names using the
                correct Chrome locale codes automatically.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 3: write your source messages.json
              </h2>
              <p className="text-muted-foreground mb-4">
                Create{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/en/messages.json
                </code>{" "}
                with your source strings:
              </p>
              <CodeBlock>{`{
  "appName": {
    "message": "My Extension",
    "description": "Name shown in the Chrome toolbar and Web Store."
  },
  "appDescription": {
    "message": "Boost your productivity with one click.",
    "description": "Short description shown in the Web Store listing."
  },
  "popupTitle": {
    "message": "Settings",
    "description": "Title of the extension popup window."
  },
  "enableButton": {
    "message": "Enable",
    "description": "Label on the main toggle button."
  }
}`}</CodeBlock>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Using __MSG_key__ in manifest.json
              </h2>
              <p className="text-muted-foreground mb-4">
                Manifest fields like{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">name</code> and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  description
                </code>{" "}
                support a special substitution syntax:{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>
                . Chrome replaces these tokens with the matching entry from the active
                locale&rsquo;s{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                before the extension loads.
              </p>
              <CodeBlock>{`{
  "manifest_version": 3,
  "name": "__MSG_appName__",
  "description": "__MSG_appDescription__",
  "default_locale": "en"
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                When a German user installs the extension, Chrome reads{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/de/messages.json
                </code>{" "}
                and substitutes{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_appName__
                </code>{" "}
                with the German translation of{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">appName</code>.
                This is what makes the Chrome Web Store display your extension in the
                visitor&rsquo;s language.
              </p>
              <Callout type="info">
                Only a subset of manifest fields support{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>
                : <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">name</code>,{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  description
                </code>
                ,{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  short_name
                </code>
                , and a handful of others. Most extension logic uses{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  chrome.i18n.getMessage()
                </code>{" "}
                in JavaScript instead.
              </Callout>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Step 4: call chrome.i18n.getMessage() in your code
              </h2>
              <p className="text-muted-foreground mb-4">
                In your extension&rsquo;s JavaScript, HTML, or CSS files, use{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n.getMessage()
                </code>{" "}
                to retrieve strings at runtime:
              </p>
              <CodeBlock>{`// background.js / popup.js / content.js
const title = chrome.i18n.getMessage("popupTitle");
// → "Settings" (en) or "Einstellungen" (de), etc.

const btnLabel = chrome.i18n.getMessage("enableButton");
document.getElementById("toggle").textContent = btnLabel;`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                In HTML files you cannot call JavaScript inline, so a common pattern is to set text
                content from a script that runs on DOMContentLoaded:
              </p>
              <CodeBlock>{`<!-- popup.html -->
<button id="toggle"></button>
<script src="popup.js"></script>

// popup.js
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("toggle").textContent =
    chrome.i18n.getMessage("enableButton");
});`}</CodeBlock>
              <Callout type="info">
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  chrome.i18n.getMessage()
                </code>{" "}
                returns an empty string if the key doesn&rsquo;t exist in the active locale{" "}
                <em>and</em> the default locale. Always test with your default locale first to catch
                missing keys early.
              </Callout>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How Chrome picks the right messages.json
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome uses a two-step fallback when resolving locale strings:
              </p>
              <ol className="space-y-3 text-muted-foreground">
                <li className="flex gap-3">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                    1
                  </span>
                  <span>
                    Look for{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      _locales/{"{user's locale}"}/messages.json
                    </code>
                    . If found and the key exists, use it.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                    2
                  </span>
                  <span>
                    If not found, fall back to{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      _locales/{"{default_locale}"}/messages.json
                    </code>
                    .
                  </span>
                </li>
              </ol>
              <p className="text-muted-foreground mt-4">
                For example, if{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                is <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">"en"</code>{" "}
                and a user has Chrome set to Swiss German (
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">de_CH</code>
                ), Chrome first checks for{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/de_CH/messages.json
                </code>
                . If that folder doesn&rsquo;t exist, it tries{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/de/messages.json
                </code>
                . If that also doesn&rsquo;t exist, it falls back to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/en/messages.json
                </code>
                .
              </p>
              <Callout type="info">
                Individual keys also fall back independently. If a key is present in the
                user&rsquo;s locale file but another key is missing, Chrome fetches the missing key
                from{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                without failing. This means partially-translated locale files still work.
              </Callout>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Testing i18n locally</h2>
              <p className="text-muted-foreground mb-4">
                Chrome does not provide a built-in locale switcher for unpacked extensions, but you
                can test different locales using the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">--lang</code>{" "}
                flag when launching Chrome from the command line:
              </p>
              <CodeBlock>{`# macOS
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --lang=de

# Windows
"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --lang=de

# Linux
google-chrome --lang=de`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                After launching with{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">--lang=de</code>,
                load your unpacked extension and all{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n.getMessage()
                </code>{" "}
                calls will resolve from{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/de/messages.json
                </code>
                .
              </p>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Common mistakes</h2>
              <div className="space-y-4">
                <MistakeItem
                  mistake="Hyphen instead of underscore in locale folder names"
                  detail={
                    <>
                      A folder named{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt-BR</code>{" "}
                      is silently ignored. The correct name is{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_BR</code>.
                      Chrome only recognises underscored locale codes from its approved list.
                    </>
                  }
                />
                <MistakeItem
                  mistake="_locales without default_locale (or vice versa)"
                  detail={
                    <>
                      Both must exist together. Creating{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales/
                      </code>{" "}
                      without{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        default_locale
                      </code>{" "}
                      in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        manifest.json
                      </code>{" "}
                      causes a manifest validation error and the extension fails to load.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Forgetting to include the default locale folder"
                  detail={
                    <>
                      If{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        default_locale
                      </code>{" "}
                      is{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">"en"</code>{" "}
                      but there is no{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales/en/
                      </code>{" "}
                      folder, the extension will fail to load. The default locale folder must always
                      be present.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Using __MSG_key__ outside supported manifest fields"
                  detail={
                    <>
                      Only specific manifest fields support the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_key__
                      </code>{" "}
                      syntax. Using it in unsupported fields (like{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        permissions
                      </code>
                      ) will cause it to be treated as a literal string, not a translation lookup.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Missing key in default_locale messages.json"
                  detail={
                    <>
                      If a key is missing from the default locale file,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        getMessage()
                      </code>{" "}
                      returns an empty string for users of any locale. Always treat the default
                      locale file as the authoritative source and keep it complete.
                    </>
                  }
                />
              </div>
            </section>

            {/* Section 10 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What the finished structure looks like
              </h2>
              <p className="text-muted-foreground mb-4">
                After adding a few translations, your extension root should look like this:
              </p>
              <CodeBlock>{`my-extension/
├── manifest.json           ← includes "default_locale": "en"
├── background.js
├── popup.html
├── popup.js
├── icons/
│   └── icon128.png
└── _locales/
    ├── en/
    │   └── messages.json   ← source strings (complete)
    ├── de/
    │   └── messages.json   ← German translation
    ├── fr/
    │   └── messages.json   ← French translation
    ├── es/
    │   └── messages.json   ← Spanish translation
    ├── ja/
    │   └── messages.json   ← Japanese translation
    └── pt_BR/
        └── messages.json   ← Brazilian Portuguese translation`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                This is exactly the ZIP structure LocalePack generates for you — with every locale
                folder named correctly and every{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                file validated against Chrome&rsquo;s format.
              </p>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Skip the manual work: generate your _locales ZIP instantly
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Upload your source{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                , choose your target languages, and LocalePack generates a ready-to-extract{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                with correctly named folders and validated{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                files. Placeholders preserved. Pay once, no subscription.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Generate my _locales ZIP →
              </Link>
            </section>

            {/* Back to blog */}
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
      ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200"
      : "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200";
  return (
    <div className={`border rounded-lg p-4 text-sm leading-relaxed mt-4 ${styles}`}>{children}</div>
  );
}

function MistakeItem({ mistake, detail }: { mistake: string; detail: React.ReactNode }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="font-semibold text-sm mb-1">{mistake}</p>
      <p className="text-sm text-muted-foreground leading-relaxed">{detail}</p>
    </div>
  );
}

const LOCALE_TABLE: { code: string; language: string }[] = [
  { code: "ar", language: "Arabic" },
  { code: "am", language: "Amharic" },
  { code: "bg", language: "Bulgarian" },
  { code: "bn", language: "Bengali" },
  { code: "ca", language: "Catalan" },
  { code: "cs", language: "Czech" },
  { code: "da", language: "Danish" },
  { code: "de", language: "German" },
  { code: "el", language: "Greek" },
  { code: "en", language: "English" },
  { code: "en_AU", language: "English (Australia)" },
  { code: "en_GB", language: "English (UK)" },
  { code: "en_US", language: "English (US)" },
  { code: "es", language: "Spanish" },
  { code: "es_419", language: "Spanish (Latin America)" },
  { code: "et", language: "Estonian" },
  { code: "fa", language: "Persian" },
  { code: "fi", language: "Finnish" },
  { code: "fil", language: "Filipino" },
  { code: "fr", language: "French" },
  { code: "gu", language: "Gujarati" },
  { code: "he", language: "Hebrew" },
  { code: "hi", language: "Hindi" },
  { code: "hr", language: "Croatian" },
  { code: "hu", language: "Hungarian" },
  { code: "id", language: "Indonesian" },
  { code: "it", language: "Italian" },
  { code: "ja", language: "Japanese" },
  { code: "kn", language: "Kannada" },
  { code: "ko", language: "Korean" },
  { code: "lt", language: "Lithuanian" },
  { code: "lv", language: "Latvian" },
  { code: "ml", language: "Malayalam" },
  { code: "mr", language: "Marathi" },
  { code: "ms", language: "Malay" },
  { code: "nl", language: "Dutch" },
  { code: "no", language: "Norwegian" },
  { code: "pl", language: "Polish" },
  { code: "pt_BR", language: "Portuguese (Brazil)" },
  { code: "pt_PT", language: "Portuguese (Portugal)" },
  { code: "ro", language: "Romanian" },
  { code: "ru", language: "Russian" },
  { code: "sk", language: "Slovak" },
  { code: "sl", language: "Slovenian" },
  { code: "sr", language: "Serbian" },
  { code: "sv", language: "Swedish" },
  { code: "sw", language: "Swahili" },
  { code: "ta", language: "Tamil" },
  { code: "te", language: "Telugu" },
  { code: "th", language: "Thai" },
  { code: "tr", language: "Turkish" },
  { code: "uk", language: "Ukrainian" },
  { code: "vi", language: "Vietnamese" },
  { code: "zh_CN", language: "Chinese (Simplified)" },
  { code: "zh_TW", language: "Chinese (Traditional)" },
];
