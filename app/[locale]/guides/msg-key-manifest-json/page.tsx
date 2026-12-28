import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/msg-key-manifest-json" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "__MSG_key__ in manifest.json explained",
    description:
      "How the __MSG_key__ substitution syntax works in Chrome and Firefox extension manifests: which fields support it, how Chrome resolves tokens at load time, common pitfalls, and how it connects to your store listing.",
    alternates,
    openGraph: {
      title: "__MSG_key__ in manifest.json explained",
      description:
        "How the __MSG_key__ substitution syntax works in Chrome extension manifests, which fields support it, and the pitfalls that cause silent failures.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function MsgKeyManifestJson({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "__MSG_key__ in manifest.json explained",
    datePublished: "2026-03-06",
    dateModified: "2026-03-06",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "__MSG_key__ in manifest.json explained",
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
            <span className="text-foreground">__MSG_key__ in manifest.json</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-06" className="text-sm text-muted-foreground block mb-4">
              March 6, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              __MSG_key__ in manifest.json explained
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Chrome and Firefox let you embed locale-aware strings directly in{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                manifest.json
              </code>{" "}
              using the{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">__MSG_key__</code>{" "}
              token syntax. These tokens are substituted before your extension loads — which means
              your extension name, description, and action tooltip can all display in the
              user&rsquo;s language without any JavaScript. Here is exactly how it works, which
              fields support it, and every pitfall that causes silent failures.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">What __MSG_key__ does</h2>
              <p className="text-muted-foreground mb-4">
                When Chrome or Firefox reads{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>
                , it scans string values for tokens matching the pattern{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                — two underscores, the word{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">MSG</code>, an
                underscore, the key name, then two more underscores. For each token it finds, it
                looks up{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">key</code> in the
                active locale&rsquo;s{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                file and replaces the token with the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">message</code>{" "}
                value. This happens at <strong>manifest parse time</strong> — before any JavaScript
                runs.
              </p>
              <CodeBlock>{`// manifest.json
{
  "manifest_version": 3,
  "name": "__MSG_appName__",
  "description": "__MSG_appDescription__",
  "default_locale": "en",
  "version": "1.0.0",
  "action": {
    "default_title": "__MSG_actionTitle__",
    "default_popup": "popup.html"
  }
}

// _locales/en/messages.json
{
  "appName":        { "message": "Tab Manager Pro" },
  "appDescription": { "message": "Organize your browser tabs with one click." },
  "actionTitle":    { "message": "Open Tab Manager" }
}

// _locales/de/messages.json
{
  "appName":        { "message": "Tab Manager Pro" },
  "appDescription": { "message": "Organisiere deine Browser-Tabs mit einem Klick." },
  "actionTitle":    { "message": "Tab-Manager öffnen" }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                For a German-language user, Chrome reads{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/de/messages.json
                </code>{" "}
                and resolves the manifest as if it were written:
              </p>
              <CodeBlock>{`{
  "name": "Tab Manager Pro",
  "description": "Organisiere deine Browser-Tabs mit einem Klick.",
  "action": { "default_title": "Tab-Manager öffnen" }
}`}</CodeBlock>
              <Callout type="info">
                The substitution is entirely invisible to your JavaScript. By the time your
                background service worker or popup script runs, the manifest values are already
                resolved.{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  chrome.runtime.getManifest().name
                </code>{" "}
                returns the already-substituted string.
              </Callout>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Which manifest fields support __MSG_key__
              </h2>
              <p className="text-muted-foreground mb-4">
                Not every manifest field accepts the token. Chrome only substitutes{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                in fields that it treats as user-visible strings. Using the token in an unsupported
                field causes it to be treated as a literal string — it will appear exactly as{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                in the UI.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Manifest field</th>
                      <th className="text-left px-4 py-3 font-semibold">Supported</th>
                      <th className="text-left px-4 py-3 font-semibold">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FIELD_TABLE.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs font-mono">{row.field}</td>
                        <td className="px-4 py-3 text-xs">
                          {row.supported ? (
                            <span className="text-green-600 dark:text-green-400 font-semibold">
                              ✓ Yes
                            </span>
                          ) : (
                            <span className="text-red-600 dark:text-red-400 font-semibold">
                              ✗ No
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4 text-sm">
                In practice, most developers only use{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">__MSG_</code> for{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">name</code> and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  description
                </code>{" "}
                — the two fields that appear in both the browser toolbar and the store listing.
              </p>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How Chrome resolves the active locale
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome determines which{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                to use by checking the user&rsquo;s browser UI language against your available{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folders, following a three-step fallback:
              </p>
              <ol className="space-y-3 text-muted-foreground">
                <li className="flex gap-3">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                    1
                  </span>
                  <span>
                    Look for the exact locale match:{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      _locales/de_AT/messages.json
                    </code>{" "}
                    for an Austrian German user.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                    2
                  </span>
                  <span>
                    If not found, try the parent language:{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      _locales/de/messages.json
                    </code>
                    .
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                    3
                  </span>
                  <span>
                    If still not found, fall back to{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      _locales/{"{default_locale}"}/messages.json
                    </code>
                    .
                  </span>
                </li>
              </ol>
              <p className="text-muted-foreground mt-4">
                This fallback applies to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                tokens in the manifest the same way it applies to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n.getMessage()
                </code>{" "}
                calls in JavaScript. See{" "}
                <Link
                  href="/guides/how-to-localize-chrome-extension"
                  className="text-primary hover:underline"
                >
                  the complete Chrome extension localization guide
                </Link>{" "}
                for the full setup walkthrough.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The connection to the Chrome Web Store listing
              </h2>
              <p className="text-muted-foreground mb-4">
                This is one of the most valuable but least understood aspects of{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>
                : the Chrome Web Store reads your manifest and uses the resolved{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">name</code> and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  description
                </code>{" "}
                values to display your extension to store visitors in their language.
              </p>
              <p className="text-muted-foreground mb-4">
                Concretely: if you have a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/de/messages.json
                </code>{" "}
                with a German{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  appDescription
                </code>
                , a German-speaking user browsing the Chrome Web Store sees your extension
                description in German — automatically, without you entering anything in the Chrome
                Developer Dashboard.
              </p>
              <Callout type="info">
                This only applies to the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">name</code> and{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  description
                </code>{" "}
                fields (max 132 characters for description). The long-form store page description,
                screenshots, and promotional tiles are entered separately in the Chrome Developer
                Dashboard — they are not read from{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                . If you upload a per-locale description in the dashboard, that text takes priority
                over the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">__MSG_</code>{" "}
                substitution.
              </Callout>
              <p className="text-muted-foreground mt-4">
                Firefox AMO works the same way: it resolves{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_appName__
                </code>{" "}
                and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_appDescription__
                </code>{" "}
                from your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                files and displays the localized text on the add-on listing page for visitors in
                matching locales.
              </p>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Common pitfalls</h2>
              <div className="space-y-4">
                <PitfallItem
                  title="Key referenced in manifest but missing from default_locale"
                  severity="upload-reject"
                  detail={
                    <>
                      If{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_appName__
                      </code>{" "}
                      is in your manifest but{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        appName
                      </code>{" "}
                      is absent from your{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        default_locale
                      </code>{" "}
                      messages.json, the Chrome Web Store rejects your upload with a validation
                      error. Locally, Chrome displays an empty string for the extension name. Always
                      validate that every{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_key__
                      </code>{" "}
                      reference has a corresponding key in your source file before uploading.
                    </>
                  }
                  fix={`// ✗ manifest references appName, but it's missing from the source file
// _locales/en/messages.json
{ "appDescription": { "message": "..." } }  // ← appName is missing

// ✓ add the missing key
{ "appName": { "message": "My Extension" }, "appDescription": { "message": "..." } }`}
                />
                <PitfallItem
                  title="Typo in the token name"
                  severity="silent"
                  detail={
                    <>
                      A typo like{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_appame__
                      </code>{" "}
                      (missing the &lsquo;N&rsquo;) causes Chrome to look for a key named{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">appame</code>
                      , find nothing, and display an empty string for the extension name. The
                      extension still loads — you just won&rsquo;t see a name in the toolbar or
                      store listing.
                    </>
                  }
                  fix={`// ✗ typo — token is __MSG_appame__ (missing N)
"name": "__MSG_appame__"

// ✓ matches the key exactly
"name": "__MSG_appName__"`}
                />
                <PitfallItem
                  title="Using __MSG_key__ in an unsupported field"
                  severity="literal"
                  detail={
                    <>
                      Fields like{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        version
                      </code>
                      ,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        permissions
                      </code>
                      , and{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        content_scripts
                      </code>{" "}
                      do not support{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_key__
                      </code>
                      . Chrome treats the token as a literal string value — your manifest ends up
                      with{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        &quot;version&quot;: &quot;__MSG_version__&quot;
                      </code>
                      , which fails validation entirely.
                    </>
                  }
                  fix={`// ✗ version does not support __MSG_ substitution
"version": "__MSG_version__"   ← fails manifest validation

// ✓ version must be a literal semver string
"version": "1.0.0"`}
                />
                <PitfallItem
                  title="Using __MSG_key__ in HTML or JavaScript"
                  severity="literal"
                  detail={
                    <>
                      The{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_key__
                      </code>{" "}
                      substitution only happens when Chrome parses{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        manifest.json
                      </code>{" "}
                      and CSS files loaded via{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        content_scripts
                      </code>
                      . In HTML files, the token renders as the literal string. In JavaScript, it is
                      not evaluated at all. Use{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        chrome.i18n.getMessage()
                      </code>{" "}
                      in JS and set{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        textContent
                      </code>{" "}
                      from a script in HTML.
                    </>
                  }
                  fix={`<!-- ✗ does NOT work in HTML — renders as literal text -->
<h1>__MSG_appName__</h1>

<!-- ✓ set text content from JS instead -->
<h1 id="title"></h1>
<script>
  document.getElementById("title").textContent =
    chrome.i18n.getMessage("appName");
</script>`}
                />
                <PitfallItem
                  title="Hardcoding strings in manifest instead of using __MSG_"
                  severity="missed-opportunity"
                  detail={
                    <>
                      If your manifest has{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        &quot;name&quot;: &quot;Tab Manager Pro&quot;
                      </code>{" "}
                      as a literal string, Chrome always displays the English name — even if you
                      have perfectly good translations in all your{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      files. The Chrome Web Store also always shows the English name to all users.
                      Switching to{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_appName__
                      </code>{" "}
                      costs nothing and immediately improves store discoverability in non-English
                      markets.
                    </>
                  }
                  fix={`// ✗ always shows English, ignores translations
"name": "Tab Manager Pro"

// ✓ resolves from messages.json for each user's locale
"name": "__MSG_appName__"`}
                />
              </div>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Minimal working example</h2>
              <p className="text-muted-foreground mb-4">
                Here is the smallest possible extension that uses{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                correctly, with English and German locales:
              </p>
              <CodeBlock>{`// manifest.json
{
  "manifest_version": 3,
  "name": "__MSG_appName__",
  "description": "__MSG_appDescription__",
  "default_locale": "en",
  "version": "1.0.0"
}

// _locales/en/messages.json
{
  "appName": {
    "message": "My Extension",
    "description": "The extension name shown in the toolbar and Chrome Web Store."
  },
  "appDescription": {
    "message": "A short description of what my extension does.",
    "description": "Short store listing description. Max 132 characters."
  }
}

// _locales/de/messages.json
{
  "appName": {
    "message": "Meine Erweiterung",
    "description": "The extension name shown in the toolbar and Chrome Web Store."
  },
  "appDescription": {
    "message": "Eine kurze Beschreibung meiner Erweiterung.",
    "description": "Short store listing description. Max 132 characters."
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                With this setup, German-language users see &ldquo;Meine Erweiterung&rdquo; in the
                Chrome toolbar, in the extension management page at{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome://extensions
                </code>
                , and in the Chrome Web Store listing — all from those two keys in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>
                .
              </p>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Validating __MSG_key__ references before uploading
              </h2>
              <p className="text-muted-foreground mb-4">
                The Chrome Web Store validates all{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                references on upload and rejects any ZIP where a referenced key is missing from the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                file. You can catch this locally before uploading with a short script — the same one
                from the{" "}
                <Link
                  href="/guides/validate-messages-json"
                  className="text-primary hover:underline"
                >
                  messages.json validation guide
                </Link>
                :
              </p>
              <CodeBlock>{`// validate-manifest-keys.mjs
import { readFileSync } from "node:fs";
import { join } from "node:path";

const manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
const defaultLocale = manifest.default_locale;

if (!defaultLocale) process.exit(0);

const sourceKeys = new Set(
  Object.keys(JSON.parse(readFileSync(join("_locales", defaultLocale, "messages.json"), "utf8")))
);

const manifestStr = JSON.stringify(manifest);
const MSG_RE = /__MSG_([A-Za-z0-9_@]+)__/g;
let hasErrors = false;

for (const [, key] of manifestStr.matchAll(MSG_RE)) {
  if (!sourceKeys.has(key)) {
    console.error(\`manifest.json: __MSG_\${key}__ not found in \${defaultLocale}/messages.json\`);
    hasErrors = true;
  }
}

if (hasErrors) process.exit(1);
else console.log("All manifest __MSG_ references valid ✓");`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                See{" "}
                <Link
                  href="/guides/default-locale-rules-and-errors"
                  className="text-primary hover:underline"
                >
                  default_locale rules and common errors
                </Link>{" "}
                for the full list of manifest validation errors Chrome and the Web Store enforce.
              </p>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Quick reference</h2>
              <div className="space-y-3">
                <SummaryRow
                  label="Token syntax"
                  value="__MSG_keyName__ (double underscores on both sides)"
                />
                <SummaryRow
                  label="Key name rules"
                  value="Letters, numbers, underscores, and @ — case-sensitive"
                />
                <SummaryRow
                  label="When substituted"
                  value="At manifest parse time, before any JavaScript runs"
                />
                <SummaryRow
                  label="Fallback chain"
                  value="Exact locale → parent language → default_locale"
                />
                <SummaryRow
                  label="Supported in"
                  value="name, short_name, description, action.default_title, commands[*].description, omnibox.keyword"
                />
                <SummaryRow
                  label="NOT supported in"
                  value="version, permissions, content_scripts, background.service_worker, HTML, JavaScript"
                />
                <SummaryRow label="Also works in" value="CSS files loaded via content_scripts" />
                <SummaryRow
                  label="Missing key result"
                  value="Empty string in UI; upload rejected by Chrome Web Store"
                />
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate appName and appDescription into 52 languages
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Once your manifest uses{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  __MSG_appName__
                </code>{" "}
                and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  __MSG_appDescription__
                </code>
                , LocalePack translates those keys — along with all your other in-extension strings
                — into up to 52 languages. The output ZIP has correctly named{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                folders, validated JSON, and preserved placeholders. Upload once, pay once,
                download.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my extension strings →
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
      ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200"
      : "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200";
  return (
    <div className={`border rounded-lg p-4 text-sm leading-relaxed mt-4 ${styles}`}>{children}</div>
  );
}

function PitfallItem({
  title,
  severity,
  detail,
  fix,
}: {
  title: string;
  severity: "upload-reject" | "silent" | "literal" | "missed-opportunity";
  detail: React.ReactNode;
  fix: string;
}) {
  const severityLabel: Record<typeof severity, string> = {
    "upload-reject": "upload rejected",
    silent: "silent failure",
    literal: "renders literally",
    "missed-opportunity": "missed localization",
  };
  const severityStyle: Record<typeof severity, string> = {
    "upload-reject": "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400",
    silent: "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400",
    literal: "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400",
    "missed-opportunity": "bg-muted text-muted-foreground",
  };
  return (
    <div className="border border-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <p className="font-semibold text-sm">{title}</p>
        <span
          className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${severityStyle[severity]}`}
        >
          {severityLabel[severity]}
        </span>
      </div>
      <div className="text-sm text-muted-foreground leading-relaxed mb-3">{detail}</div>
      <CodeBlock>{fix}</CodeBlock>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col sm:flex-row gap-1 sm:gap-4 border border-border rounded-lg px-4 py-3">
      <span className="text-xs font-semibold text-muted-foreground shrink-0 sm:w-40">{label}</span>
      <span className="text-xs font-mono text-foreground">{value}</span>
    </div>
  );
}

const FIELD_TABLE = [
  {
    field: "name",
    supported: true,
    notes: "Extension name in toolbar, store listing, and chrome://extensions",
  },
  {
    field: "short_name",
    supported: true,
    notes: "Shorter name used in space-constrained UI contexts",
  },
  {
    field: "description",
    supported: true,
    notes: "Store listing short description (max 132 chars on Chrome)",
  },
  {
    field: "action.default_title",
    supported: true,
    notes: "Tooltip when hovering over the extension's toolbar button",
  },
  {
    field: "commands[*].description",
    supported: true,
    notes: "Keyboard shortcut description shown in chrome://extensions/shortcuts",
  },
  { field: "omnibox.keyword", supported: true, notes: "Address bar trigger keyword" },
  {
    field: "version",
    supported: false,
    notes: "Must be a literal semver string — substitution causes validation failure",
  },
  { field: "permissions", supported: false, notes: "Permission identifiers are not localizable" },
  {
    field: "content_scripts[*].matches",
    supported: false,
    notes: "URL match patterns — not localizable",
  },
  {
    field: "background.service_worker",
    supported: false,
    notes: "Script file path — not localizable",
  },
  { field: "icons", supported: false, notes: "Icon file paths — not localizable" },
];
