import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/safari-web-extensions-localization" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "Safari Web Extensions localization notes",
    description:
      "How Safari Web Extensions use the same messages.json/_locales format as Chrome and Firefox, what to know for Mac App Store submission, and Safari-specific i18n details.",
    alternates,
    openGraph: {
      title: "Safari Web Extensions localization notes",
      description:
        "How Safari Web Extensions use the same messages.json/_locales format as Chrome and Firefox, and what to know for Mac App Store submission.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function SafariWebExtensionsLocalization({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "Safari Web Extensions localization notes",
    datePublished: "2026-02-21",
    dateModified: "2026-02-21",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "Safari Web Extensions localization notes",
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
            <span className="text-foreground">Safari Web Extensions localization</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-02-21" className="text-sm text-muted-foreground block mb-4">
              February 21, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Safari Web Extensions localization notes
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Safari Web Extensions use the same{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code> /{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                messages.json
              </code>{" "}
              format as Chrome and Firefox. The file format, placeholder syntax, and{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                default_locale
              </code>{" "}
              rule all carry over. What&rsquo;s different is distribution — Safari extensions ship
              through the Mac App Store (and iOS App Store), which introduces Xcode project
              structure and App Store Connect review.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The common WebExtension format
              </h2>
              <p className="text-muted-foreground mb-4">
                Apple adopted the WebExtension standard starting with Safari 14 (macOS Big Sur,
                2020). This means the i18n file structure is identical to Chrome and Firefox:
              </p>
              <CodeBlock>{`my-safari-extension/
├── manifest.json           ← "default_locale": "en" required
└── _locales/
    ├── en/
    │   └── messages.json
    ├── de/
    │   └── messages.json
    ├── ja/
    │   └── messages.json
    └── fr/
        └── messages.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                A{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                file that works in Chrome works in Safari without modification. The same{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                syntax, the same{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$1</code>–
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$9</code>{" "}
                positional substitutions, and the same{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                manifest substitution all work. If you already have a working Chrome or Firefox
                extension with{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>,
                the Safari version will use the same files.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">browser.i18n in Safari</h2>
              <p className="text-muted-foreground mb-4">
                Safari exposes the i18n API as{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  browser.i18n
                </code>{" "}
                — the same namespace as Firefox. It also supports{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n
                </code>{" "}
                as an alias for Chrome compatibility. The method signatures are identical across all
                three browsers:
              </p>
              <CodeBlock>{`// All three work in Safari:
browser.i18n.getMessage("appName");
browser.i18n.getMessage("welcomeMessage", ["Alice"]);
browser.i18n.getUILanguage();

// Chrome-compat alias also works:
chrome.i18n.getMessage("appName");`}</CodeBlock>
              <Callout type="info">
                Like Firefox,{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  browser.i18n.getMessage()
                </code>{" "}
                is synchronous in Safari — it returns a plain string, not a Promise. This is
                consistent across all browsers. The{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">browser.*</code>{" "}
                namespace is preferred in cross-browser code.
              </Callout>
              <p className="text-muted-foreground mt-4">
                If you maintain a single codebase for Chrome, Firefox, and Safari, the cross-browser
                shim from the{" "}
                <Link
                  href="/guides/firefox-webextensions-i18n-messages-json"
                  className="text-primary hover:underline"
                >
                  Firefox i18n article
                </Link>{" "}
                works for all three:
              </p>
              <CodeBlock>{`// i18n.js — cross-browser shim (Chrome + Firefox + Safari)
const i18n = (typeof browser !== "undefined" ? browser : chrome).i18n;

export function t(key, substitutions) {
  return i18n.getMessage(key, substitutions);
}`}</CodeBlock>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                messages.json format in Safari
              </h2>
              <p className="text-muted-foreground mb-4">
                Safari supports the full WebExtension message schema — all three fields work exactly
                as in Chrome and Firefox:
              </p>
              <CodeBlock>{`{
  "appName": {
    "message": "My Safari Extension",
    "description": "Name shown in Safari toolbar and App Store listing."
  },
  "tabCount": {
    "message": "$COUNT$ tabs open",
    "description": "Status text showing the number of open tabs.",
    "placeholders": {
      "count": {
        "content": "$1",
        "example": "5"
      }
    }
  },
  "welcomeMessage": {
    "message": "Welcome, $USER_NAME$!",
    "description": "Greeting shown when user opens the extension popup.",
    "placeholders": {
      "user_name": {
        "content": "$1",
        "example": "Alice"
      }
    }
  }
}`}</CodeBlock>
              <div className="space-y-3 mt-5">
                <FieldDoc
                  name="message"
                  required
                  description="The translated string. getMessage() returns this value with placeholder tokens replaced. Safari handles $PLACEHOLDER$ tokens identically to Chrome."
                />
                <FieldDoc
                  name="description"
                  required={false}
                  description="Context for translators. Safari ignores this at runtime, but AI translation tools (including LocalePack) use it to produce more accurate translations."
                />
                <FieldDoc
                  name="placeholders"
                  required={false}
                  description="Named dynamic values mapping $NAME$ tokens to positional substitutions ($1–$9). Safari preserves these identically to Chrome and Firefox."
                />
              </div>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Safari extension project structure in Xcode
              </h2>
              <p className="text-muted-foreground mb-4">
                Unlike Chrome and Firefox where you load an unpacked folder or ZIP, Safari Web
                Extensions are wrapped in a native macOS/iOS app. Apple provides a conversion tool
                and Xcode template:
              </p>
              <CodeBlock>{`# Convert an existing Chrome/Firefox extension to Safari
xcrun safari-web-extension-converter /path/to/your/extension

# This creates an Xcode project with:
# MyExtension/
# ├── MyExtension.xcodeproj
# ├── Shared (Extension)/
# │   └── Resources/
# │       ├── manifest.json
# │       ├── _locales/
# │       │   ├── en/messages.json
# │       │   ├── de/messages.json
# │       │   └── ...
# │       ├── popup.html
# │       └── background.js
# └── macOS (App)/
# └── iOS (App)/`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The important path is{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  Shared (Extension)/Resources/
                </code>
                . This is where your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>{" "}
                folder lives inside the Xcode project. When you extract LocalePack&rsquo;s ZIP
                output, copy the locale folders into this{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">Resources/</code>{" "}
                directory and make sure they are included in the Xcode build target.
              </p>
              <Callout type="warning">
                Unlike Chrome and Firefox, you cannot &ldquo;reload&rdquo; an unpacked extension
                with a file watcher. You must rebuild in Xcode and reload Safari for changes to take
                effect. Use{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  Develop → Allow Unsigned Extensions
                </code>{" "}
                in Safari to enable unsigned development builds.
              </Callout>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Manifest V2 vs V3 in Safari
              </h2>
              <p className="text-muted-foreground mb-4">
                Safari supports both Manifest V2 and Manifest V3. The i18n system is identical in
                both versions — the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                format,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>
                , and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                substitution all work the same way regardless of manifest version.
              </p>
              <CodeBlock>{`{
  "manifest_version": 3,
  "name": "__MSG_appName__",
  "description": "__MSG_appDescription__",
  "default_locale": "en",
  "version": "1.0.0"
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 text-sm">
                Apple&rsquo;s{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  safari-web-extension-converter
                </code>{" "}
                tool handles both MV2 and MV3 input. If you&rsquo;re porting an existing Chrome MV3
                extension, the converter will preserve your manifest and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder as-is.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Mac App Store &amp; iOS App Store submission
              </h2>
              <p className="text-muted-foreground mb-4">
                Safari extensions are distributed through the App Store, not a web-based add-on
                store. This creates an important distinction in how localization works:
              </p>
              <div className="space-y-4">
                <InfoCard
                  title="Two separate localization layers"
                  body={
                    <>
                      <ol className="mt-2 space-y-1 list-none">
                        <li className="flex gap-2">
                          <span className="shrink-0 font-semibold text-foreground">1.</span>
                          <span>
                            <strong className="text-foreground">In-extension strings</strong> — from{" "}
                            <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                              _locales/*/messages.json
                            </code>
                            . These are what{" "}
                            <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                              browser.i18n.getMessage()
                            </code>{" "}
                            returns at runtime (popup text, toolbar labels, options page strings).
                          </span>
                        </li>
                        <li className="flex gap-2">
                          <span className="shrink-0 font-semibold text-foreground">2.</span>
                          <span>
                            <strong className="text-foreground">App Store listing</strong> — managed
                            in App Store Connect. App name, subtitle, description, keywords, and
                            screenshots must each be localized separately in App Store Connect for
                            each target market. This is <em>not</em> read from{" "}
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
                  title="App Store Connect localization"
                  body="In App Store Connect, you choose which localizations to support for your listing. Each locale gets its own app name, subtitle, description, keywords field, and screenshots. This is entirely separate from the _locales folder in your extension code. Localizing messages.json does not update your App Store listing — you must enter those texts in App Store Connect."
                />
                <InfoCard
                  title="Xcode Localizable.strings vs messages.json"
                  body={
                    <>
                      The native macOS/iOS wrapper app around your Safari extension may have its own
                      UI (an &ldquo;About&rdquo; screen, onboarding, etc.). Those native strings use
                      Apple&rsquo;s{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        Localizable.strings
                      </code>{" "}
                      or{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        .xcstrings
                      </code>{" "}
                      format — not{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>
                      . Keep these separate: LocalePack handles{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      for the web extension part; use Xcode&rsquo;s built-in export/import for
                      native strings.
                    </>
                  }
                />
              </div>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Locale codes in Safari</h2>
              <p className="text-muted-foreground mb-4">
                Safari follows the WebExtension locale code convention — lowercase language code
                with optional underscore-separated region. The codes used in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>{" "}
                folder names are the same as Chrome:
              </p>
              <div className="space-y-3">
                <ComparisonRow
                  label="Widely supported (Chrome + Firefox + Safari)"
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
                    "it",
                  ]}
                  variant="shared"
                />
                <ComparisonRow
                  label="App Store Connect uses different codes (BCP 47 format)"
                  codes={["en-US", "de-DE", "fr-FR", "ja", "zh-Hans", "zh-Hant", "pt-BR", "ko"]}
                  variant="appstore"
                />
              </div>
              <Callout type="info">
                Don&rsquo;t confuse App Store Connect locale codes (BCP 47 with hyphens, e.g.&nbsp;
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">zh-Hans</code>)
                with WebExtension{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                folder names (underscores, e.g.&nbsp;
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">zh_CN</code>).
                These are two different systems. Your{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                folders use the Chrome/WebExtension convention; App Store Connect uses Apple&rsquo;s
                own BCP 47 variant.
              </Callout>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Testing Safari extension i18n locally
              </h2>
              <p className="text-muted-foreground mb-4">
                To test your Safari Web Extension in different locales during development:
              </p>
              <div className="space-y-4">
                <StepCard
                  number={1}
                  title="Enable unsigned extensions"
                  body={
                    <>
                      Open Safari → Develop menu →{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        Allow Unsigned Extensions
                      </code>
                      . This must be re-enabled every time Safari launches.
                    </>
                  }
                />
                <StepCard
                  number={2}
                  title="Change system language"
                  body="Go to System Settings → General → Language & Region. Drag the target language to the top of the Preferred Languages list. Log out and back in (or restart) for the change to take effect. Safari picks up the system locale automatically."
                />
                <StepCard
                  number={3}
                  title="Or use Xcode scheme settings"
                  body={
                    <>
                      In Xcode, edit the run scheme for your extension app: Product → Scheme → Edit
                      Scheme → Run → Options → App Language. Choose the locale to test. This
                      overrides the system locale for that run session only — no logout required.
                    </>
                  }
                />
                <StepCard
                  number={4}
                  title="Rebuild and reload"
                  body={
                    <>
                      After changing locale, rebuild in Xcode (
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">⌘B</code>)
                      and run (
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">⌘R</code>
                      ). Open Safari, enable the extension in Safari → Settings → Extensions, and
                      verify the translated strings appear.
                    </>
                  }
                />
              </div>
              <CodeBlock>{`# Alternatively, run from command line with a specific locale:
# (requires the extension app to be built first in Xcode)
open -a Safari --args -AppleLanguages "(de)"`}</CodeBlock>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Common Safari-specific pitfalls
              </h2>
              <div className="space-y-4">
                <MistakeItem
                  mistake="Forgetting to add _locales to the Xcode build target"
                  detail={
                    <>
                      After copying locale folders into{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        Shared (Extension)/Resources/
                      </code>
                      , you must verify they appear in the Xcode project navigator and are included
                      in the target&rsquo;s &ldquo;Copy Bundle Resources&rdquo; build phase. If the
                      files exist on disk but are not in the build target, they will not be included
                      in the final app bundle and Safari will silently fall back to{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        default_locale
                      </code>
                      .
                    </>
                  }
                />
                <MistakeItem
                  mistake="Confusing messages.json with Localizable.strings"
                  detail={
                    <>
                      Your Safari Web Extension has two separate i18n systems.{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      handles the web extension part (popup, content scripts, toolbar).{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        Localizable.strings
                      </code>{" "}
                      handles the native app wrapper (onboarding screens, about page). Translating
                      one does not affect the other.
                    </>
                  }
                />
                <MistakeItem
                  mistake="App Store listing not matching in-extension language"
                  detail="Your extension popup may be translated into German via messages.json, but the App Store listing still shows English because App Store Connect localizations are separate. Users see both — the store page before install, and the extension UI after. Both should be localized for a professional result."
                />
                <MistakeItem
                  mistake="Invalid JSON blocks extension loading"
                  detail={
                    <>
                      Like all browsers, Safari parses every{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      when the extension loads. A trailing comma, missing brace, or unescaped quote
                      in any locale file will prevent the entire extension from loading — even if
                      that locale is never used. Always validate JSON in every locale file before
                      building.
                    </>
                  }
                />
                <MistakeItem
                  mistake="iOS Safari Web Extensions have the same i18n rules"
                  detail={
                    <>
                      Since iOS 15, Safari Web Extensions work on iPhone and iPad using the same
                      WebExtension format. The{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales/
                      </code>{" "}
                      folder and{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      format are shared between the macOS and iOS targets in the same Xcode project.
                      One set of locale files serves both platforms.
                    </>
                  }
                />
              </div>
            </section>

            {/* Section 10 */}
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
                      <th className="text-left px-4 py-3 font-semibold">Safari</th>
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
                        <td className="px-4 py-3 text-xs font-mono">{row.safari}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate your Safari extension into 52 languages
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack generates a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                compatible with Safari, Chrome, and Firefox — correct locale codes, preserved{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                tokens, validated JSON in every file. Upload your source{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                , pay once, and extract the locale folders into your Xcode project&rsquo;s Resources
                directory.
              </p>
              <Link
                href="/safari"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Localize your Safari extension →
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

function StepCard({
  number,
  title,
  body,
}: {
  number: number;
  title: string;
  body: React.ReactNode;
}) {
  return (
    <div className="border border-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold">
          {number}
        </span>
        <p className="font-semibold text-sm">{title}</p>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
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
  variant: "shared" | "appstore";
}) {
  const tagStyle =
    variant === "shared"
      ? "bg-muted text-muted-foreground"
      : "bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400";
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
  {
    feature: "File format",
    chrome: "messages.json",
    firefox: "messages.json",
    safari: "messages.json (identical)",
  },
  {
    feature: "Folder structure",
    chrome: "_locales/{locale}/",
    firefox: "_locales/{locale}/",
    safari: "_locales/{locale}/ (in Resources/)",
  },
  {
    feature: "Runtime API",
    chrome: "chrome.i18n",
    firefox: "browser.i18n",
    safari: "browser.i18n (chrome.i18n alias)",
  },
  {
    feature: "getMessage()",
    chrome: "Synchronous",
    firefox: "Synchronous",
    safari: "Synchronous",
  },
  {
    feature: "$PLACEHOLDER$ syntax",
    chrome: "Supported",
    firefox: "Supported",
    safari: "Supported",
  },
  {
    feature: "__MSG_key__ in manifest",
    chrome: "Supported",
    firefox: "Supported",
    safari: "Supported",
  },
  {
    feature: "Manifest versions",
    chrome: "MV3 (MV2 deprecated)",
    firefox: "MV2 + MV3",
    safari: "MV2 + MV3",
  },
  {
    feature: "Distribution",
    chrome: "Chrome Web Store",
    firefox: "AMO",
    safari: "Mac / iOS App Store",
  },
  {
    feature: "Store listing i18n",
    chrome: "Chrome Developer Dashboard",
    firefox: "AMO developer hub",
    safari: "App Store Connect",
  },
  {
    feature: "Dev workflow",
    chrome: "Load unpacked",
    firefox: "web-ext run",
    safari: "Xcode build → Safari",
  },
];
