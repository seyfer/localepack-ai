import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/firefox-webextensions-i18n-messages-json" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "Firefox WebExtensions i18n: messages.json reference",
    description:
      "Using browser.i18n in Firefox add-ons: the messages.json format, how it differs from Chrome, AMO localization requirements, and common pitfalls to avoid on addons.mozilla.org.",
    alternates,
    openGraph: {
      title: "Firefox WebExtensions i18n: messages.json reference",
      description:
        "Using browser.i18n in Firefox add-ons: the messages.json format, AMO localization requirements, and common pitfalls to avoid.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function FirefoxWebExtensionsI18n({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "Firefox WebExtensions i18n: messages.json reference",
    datePublished: "2026-02-21",
    dateModified: "2026-02-21",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "Firefox WebExtensions i18n: messages.json reference",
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
            <span className="text-foreground">Firefox WebExtensions i18n</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-02-21" className="text-sm text-muted-foreground block mb-4">
              February 21, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Firefox WebExtensions i18n: messages.json reference
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Firefox add-ons use the exact same{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code> /{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                messages.json
              </code>{" "}
              format as Chrome. But the runtime API is{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">browser.i18n</code>{" "}
              instead of{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">chrome.i18n</code>,
              and AMO (addons.mozilla.org) has its own review and display behaviour. This article
              covers everything you need to know.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The format is identical to Chrome
              </h2>
              <p className="text-muted-foreground mb-4">
                Firefox implements the WebExtension standard, which uses the same{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                format Chrome pioneered. The folder structure, key schema, placeholder syntax, and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                rule are all identical:
              </p>
              <CodeBlock>{`my-addon/
├── manifest.json           ← "default_locale": "en" required
└── _locales/
    ├── en/
    │   └── messages.json
    ├── de/
    │   └── messages.json
    └── fr/
        └── messages.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                A{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                file that works in Chrome will work in Firefox without modification. The only
                differences are in the runtime API name and a handful of AMO-specific
                considerations.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                browser.i18n vs chrome.i18n
              </h2>
              <p className="text-muted-foreground mb-4">
                Firefox exposes the i18n API as{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  browser.i18n
                </code>
                . Chrome exposes it as{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n
                </code>
                . The method signatures are identical — only the namespace differs:
              </p>
              <CodeBlock>{`// Chrome / Edge / Opera
chrome.i18n.getMessage("appName");
chrome.i18n.getMessage("welcomeMessage", ["Alice"]);
chrome.i18n.getUILanguage();

// Firefox / Safari
browser.i18n.getMessage("appName");
browser.i18n.getMessage("welcomeMessage", ["Alice"]);
browser.i18n.getUILanguage();`}</CodeBlock>
              <Callout type="info">
                Firefox also supports the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">chrome.*</code>{" "}
                namespace as an alias for backwards compatibility. Code written for Chrome using{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  chrome.i18n
                </code>{" "}
                will run in Firefox without changes. The{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  browser.i18n
                </code>{" "}
                namespace is preferred in Firefox-first code because it returns Promises where
                applicable and is the canonical WebExtension API name.
              </Callout>
              <p className="text-muted-foreground mt-4 mb-3">
                If you want a single codebase that works across Chrome and Firefox, the safest
                approach is to use{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n
                </code>{" "}
                everywhere — Firefox supports it, and it avoids a runtime polyfill. Alternatively,
                use a compatibility shim:
              </p>
              <CodeBlock>{`// i18n.js — cross-browser shim
const i18n = (typeof browser !== "undefined" ? browser : chrome).i18n;

export function t(key, substitutions) {
  return i18n.getMessage(key, substitutions);
}`}</CodeBlock>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                messages.json format reference
              </h2>
              <p className="text-muted-foreground mb-4">
                Firefox supports all three fields of the WebExtension message schema:
              </p>
              <CodeBlock>{`{
  "appName": {
    "message": "My Add-on",
    "description": "Name of the add-on shown in Firefox toolbar and AMO listing."
  },
  "notificationText": {
    "message": "New message from $SENDER$",
    "description": "Push notification text shown when a new message arrives.",
    "placeholders": {
      "sender": {
        "content": "$1",
        "example": "Alice"
      }
    }
  },
  "itemCount": {
    "message": "$COUNT$ items saved",
    "description": "Status bar label showing how many items are saved.",
    "placeholders": {
      "count": {
        "content": "$1",
        "example": "12"
      }
    }
  }
}`}</CodeBlock>
              <div className="space-y-3 mt-5">
                <FieldDoc
                  name="message"
                  required
                  description="The translated string. In Firefox, getMessage() returns this value. Placeholder tokens like $SENDER$ are replaced at runtime with substitution values."
                />
                <FieldDoc
                  name="description"
                  required={false}
                  description="Translator context. Firefox itself ignores this field at runtime, but AMO reviewer tools and AI translation services (including LocalePack) read it to improve accuracy."
                />
                <FieldDoc
                  name="placeholders"
                  required={false}
                  description="Named dynamic values. Each placeholder key maps a $NAME$ token in message to a positional substitution ($1–$9) or a literal string. Firefox preserves these identically to Chrome."
                />
              </div>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Using __MSG_key__ in manifest.json
              </h2>
              <p className="text-muted-foreground mb-4">
                The{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                substitution syntax works the same way in Firefox as in Chrome. Firefox reads the
                active locale&rsquo;s{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                and substitutes the token before the manifest is evaluated:
              </p>
              <CodeBlock>{`{
  "manifest_version": 2,
  "name": "__MSG_appName__",
  "description": "__MSG_appDescription__",
  "default_locale": "en",
  "version": "1.0.0"
}`}</CodeBlock>
              <Callout type="warning">
                Firefox still supports Manifest V2, which is the most widely deployed format on AMO.
                Manifest V3 is supported from Firefox 109+. The i18n system is identical in both
                versions. If you target older Firefox releases, use MV2.
              </Callout>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">AMO localization behaviour</h2>
              <p className="text-muted-foreground mb-4">
                When you submit an add-on to AMO, the store uses your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>{" "}
                folder in two ways:
              </p>
              <div className="space-y-4">
                <InfoCard
                  title="Store listing display"
                  body={
                    <>
                      AMO shows your add-on name and description in the visitor&rsquo;s locale if a
                      matching folder exists in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales/
                      </code>
                      . If not, it falls back to your{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        default_locale
                      </code>{" "}
                      strings. This is separate from the store listing text you enter in the AMO
                      developer hub — more on that below.
                    </>
                  }
                />
                <InfoCard
                  title="Two distinct sources of text on AMO"
                  body={
                    <>
                      AMO has two separate sources for add-on text:
                      <ol className="mt-2 space-y-1 list-none">
                        <li className="flex gap-2">
                          <span className="shrink-0 font-semibold text-foreground">1.</span>
                          <span>
                            <strong className="text-foreground">In-extension strings</strong> — from{" "}
                            <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                              _locales/*/messages.json
                            </code>
                            . Displayed in the browser toolbar, popups, and options pages.
                          </span>
                        </li>
                        <li className="flex gap-2">
                          <span className="shrink-0 font-semibold text-foreground">2.</span>
                          <span>
                            <strong className="text-foreground">AMO listing text</strong> — entered
                            manually in the AMO developer hub under &ldquo;Manage Versions &rsaquo;
                            Localize.&rdquo; This is what appears on the public store page and
                            search results. It is not read from{" "}
                            <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                              messages.json
                            </code>
                            .
                          </span>
                        </li>
                      </ol>
                    </>
                  }
                />
                <InfoCard
                  title="Reviewer experience"
                  body="AMO reviewers see your extension name and description in their own locale if available. Complete, accurate translations improve the reviewer experience and reduce back-and-forth during review. Extensions with broken placeholders or obviously machine-mangled strings are more likely to receive reviewer comments."
                />
              </div>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Firefox locale codes</h2>
              <p className="text-muted-foreground mb-4">
                Firefox uses the same locale code format as Chrome — lowercase language code,
                optional underscore-separated region code — but the approved list is slightly
                different. The most important differences:
              </p>
              <div className="space-y-3">
                <ComparisonRow
                  label="Both Chrome and Firefox"
                  codes={[
                    "en",
                    "de",
                    "fr",
                    "es",
                    "ja",
                    "ko",
                    "zh_CN",
                    "zh_TW",
                    "pt_BR",
                    "ru",
                    "ar",
                    "pl",
                    "nl",
                  ]}
                  variant="both"
                />
                <ComparisonRow
                  label="Firefox accepts (Chrome may not)"
                  codes={[
                    "nb_NO",
                    "nn_NO",
                    "hy_AM",
                    "ka",
                    "az",
                    "be",
                    "mk",
                    "sq",
                    "bs",
                    "cy",
                    "eu",
                    "gl",
                  ]}
                  variant="firefox"
                />
              </div>
              <p className="text-muted-foreground mt-4 text-sm">
                In practice, if you are targeting the major languages (top 20–30 locales), the codes
                are identical between Chrome and Firefox. Differences only appear for smaller
                regional languages.
              </p>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Testing Firefox add-on i18n locally
              </h2>
              <p className="text-muted-foreground mb-4">
                The cleanest way to test a different locale in Firefox is{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">web-ext</code>,
                Mozilla&rsquo;s official CLI tool for add-on development. Pass{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  --start-url
                </code>{" "}
                along with a Firefox profile set to the target locale, or use the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">--pref</code>{" "}
                flag:
              </p>
              <CodeBlock>{`# Install web-ext globally
npm install -g web-ext

# Run with German locale
web-ext run --pref intl.locale.requested=de

# Run with Japanese locale
web-ext run --pref intl.locale.requested=ja`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                Alternatively, change the locale in Firefox directly:
              </p>
              <CodeBlock>{`# 1. Go to about:config in Firefox
# 2. Search for: intl.locale.requested
# 3. Set the value to your target locale code, e.g. "de" or "ja"
# 4. Restart Firefox
# 5. Reload your extension from about:debugging`}</CodeBlock>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Common Firefox-specific pitfalls
              </h2>
              <div className="space-y-4">
                <MistakeItem
                  mistake="Using Promises with browser.i18n.getMessage()"
                  detail={
                    <>
                      Unlike most{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        browser.*
                      </code>{" "}
                      APIs,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        browser.i18n.getMessage()
                      </code>{" "}
                      is synchronous and returns a plain string, not a Promise. Do not{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">await</code>{" "}
                      it or chain{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        .then()
                      </code>{" "}
                      — it will silently return the Promise object rather than the translated
                      string.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Forgetting default_locale causes AMO submission rejection"
                  detail={
                    <>
                      AMO runs the same manifest validation as Firefox itself. A{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales/
                      </code>{" "}
                      directory without{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        default_locale
                      </code>{" "}
                      in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        manifest.json
                      </code>{" "}
                      will cause an automatic validation failure during upload. The error appears
                      immediately in the AMO developer hub before human review even begins.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Confusing in-extension strings with AMO listing text"
                  detail="messages.json controls what users see inside the extension (toolbar badge, popup text, options page labels). The AMO store page description, screenshots, and summary are entered separately in the developer hub. Translating messages.json does not update your AMO listing — you must enter listing translations manually."
                />
                <MistakeItem
                  mistake="Invalid JSON in any locale file blocks the whole add-on"
                  detail={
                    <>
                      Firefox parses every{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      file on install. A single syntax error in any locale — trailing comma,
                      unescaped quote, missing brace — prevents the entire add-on from loading, even
                      if that locale is never used. Always validate all locale files before
                      packaging.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Placeholder name case mismatch"
                  detail={
                    <>
                      In the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        message
                      </code>{" "}
                      string,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        $SENDER$
                      </code>{" "}
                      references the placeholder defined by the key{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">sender</code>{" "}
                      (lowercase) in the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        placeholders
                      </code>{" "}
                      object. The token in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        message
                      </code>{" "}
                      is always uppercase with dollar signs; the object key is always lowercase.
                      Firefox matches them case-insensitively, but Chrome does not — so always
                      follow the convention to keep the add-on cross-browser.
                    </>
                  }
                />
              </div>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Cross-browser compatibility summary
              </h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Feature</th>
                      <th className="text-left px-4 py-3 font-semibold">Chrome</th>
                      <th className="text-left px-4 py-3 font-semibold">Firefox</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPAT_TABLE.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.feature}</td>
                        <td className="px-4 py-3 text-xs font-mono">{row.chrome}</td>
                        <td className="px-4 py-3 text-xs font-mono">{row.firefox}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate your Firefox add-on into 52 languages
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack generates a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                compatible with both Firefox and Chrome — correct locale codes, preserved{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                tokens, validated JSON in every file. Upload your source{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                , pay once, and download.
              </p>
              <Link
                href="/firefox"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Localize your Firefox add-on →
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

// --- Small components ---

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

function FieldDoc({
  name,
  required,
  description,
}: {
  name: string;
  required: boolean;
  description: string;
}) {
  return (
    <div className="border border-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-1">
        <code className="text-sm font-mono font-semibold">{name}</code>
        <span
          className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${required ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
        >
          {required ? "required" : "optional"}
        </span>
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function InfoCard({ title, body }: { title: string; body: React.ReactNode }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="font-semibold text-sm mb-2">{title}</p>
      <div className="text-sm text-muted-foreground leading-relaxed">{body}</div>
    </div>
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

function ComparisonRow({
  label,
  codes,
  variant,
}: {
  label: string;
  codes: string[];
  variant: "both" | "firefox";
}) {
  const tagStyle =
    variant === "both"
      ? "bg-muted text-muted-foreground"
      : "bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400";
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="text-xs font-semibold text-muted-foreground mb-2">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {codes.map(code => (
          <code key={code} className={`text-xs font-mono px-2 py-0.5 rounded ${tagStyle}`}>
            {code}
          </code>
        ))}
      </div>
    </div>
  );
}

const COMPAT_TABLE = [
  { feature: "File format", chrome: "messages.json", firefox: "messages.json (identical)" },
  {
    feature: "Folder structure",
    chrome: "_locales/{locale}/",
    firefox: "_locales/{locale}/ (identical)",
  },
  {
    feature: "Runtime API",
    chrome: "chrome.i18n",
    firefox: "browser.i18n (chrome.i18n also works)",
  },
  {
    feature: "getMessage()",
    chrome: "Synchronous, returns string",
    firefox: "Synchronous, returns string",
  },
  {
    feature: "Substitution args",
    chrome: "Array of strings",
    firefox: "Array of strings (identical)",
  },
  { feature: "$PLACEHOLDER$ syntax", chrome: "Supported", firefox: "Supported (identical)" },
  { feature: "__MSG_key__ in manifest", chrome: "Supported", firefox: "Supported (identical)" },
  {
    feature: "default_locale required",
    chrome: "Yes (when _locales/ exists)",
    firefox: "Yes (when _locales/ exists)",
  },
  {
    feature: "Manifest version",
    chrome: "MV3 only (MV2 deprecated)",
    firefox: "MV2 and MV3 both supported",
  },
  {
    feature: "Per-key fallback",
    chrome: "Yes (falls back to default_locale)",
    firefox: "Yes (identical)",
  },
];
