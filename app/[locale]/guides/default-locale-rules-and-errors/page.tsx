import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/default-locale-rules-and-errors" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "default_locale: rules and common errors",
    description:
      "Why default_locale is required when _locales exists, what happens when you omit it, how Chrome validates it, and how to fix the most common manifest errors caused by misconfigured i18n.",
    alternates,
    openGraph: {
      title: "default_locale: rules and common errors",
      description:
        "Why default_locale is required when _locales exists, what Chrome does when you omit it, and how to fix the most common manifest validation errors.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function DefaultLocaleRulesAndErrors({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "default_locale: rules and common errors",
    datePublished: "2026-02-21",
    dateModified: "2026-02-21",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "default_locale: rules and common errors",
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
            <span className="text-foreground">default_locale rules</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-02-21" className="text-sm text-muted-foreground block mb-4">
              February 21, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              default_locale: rules and common errors
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                default_locale
              </code>{" "}
              is a single field in{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                manifest.json
              </code>
              , but getting it wrong — or omitting it — prevents your extension from loading
              entirely. This article covers every rule Chrome enforces, the exact error messages you
              will see, and how to fix each one.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The fundamental rule</h2>
              <p className="text-muted-foreground mb-4">
                Chrome enforces a strict coupling between{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                and the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                directory. The rule has two sides:
              </p>
              <div className="space-y-3">
                <RuleCard
                  rule="If _locales/ exists → default_locale is required"
                  detail="Create the _locales directory and omit default_locale and Chrome will refuse to load your extension."
                  type="required"
                />
                <RuleCard
                  rule="If default_locale is declared → _locales/ must exist"
                  detail="Declare default_locale without creating the _locales folder and you get the same result: the extension fails to load."
                  type="required"
                />
                <RuleCard
                  rule="If neither exists → fully non-i18n extension"
                  detail="An extension without _locales/ and without default_locale is perfectly valid. It just cannot use chrome.i18n.getMessage() or __MSG_ manifest substitutions."
                  type="ok"
                />
              </div>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Error: &ldquo;default_locale is required&rdquo;
              </h2>
              <p className="text-muted-foreground mb-4">
                This is the most common mistake. You add a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>{" "}
                folder with translated files but forget to add{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                to the manifest.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">
                Chrome DevTools error:
              </p>
              <ErrorBlock>
                Could not load extension from &lsquo;/path/to/my-extension&rsquo;.
                {"\n"}Manifest file is invalid.
                {"\n"}default_locale is required if _locales/ is present.
              </ErrorBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                Fix — add default_locale to manifest.json:
              </p>
              <CodeBlock>{`{
  "manifest_version": 3,
  "name": "__MSG_appName__",
  "default_locale": "en"   ← add this
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The value must be a locale code that has a corresponding folder inside{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>.
                If{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                is <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">"en"</code>,
                there must be a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/en/messages.json
                </code>{" "}
                file.
              </p>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Error: &ldquo;_locales/ directory missing&rdquo;
              </h2>
              <p className="text-muted-foreground mb-4">
                The opposite mistake: you declare{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                but either never created{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>{" "}
                or accidentally deleted it.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">
                Chrome DevTools error:
              </p>
              <ErrorBlock>
                Could not load extension from &lsquo;/path/to/my-extension&rsquo;.
                {"\n"}Manifest file is invalid.
                {"\n"}_locales directory is missing or inaccessible.
              </ErrorBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">Fix:</p>
              <CodeBlock>{`# Create the required folder structure
mkdir -p _locales/en

# Then add _locales/en/messages.json with at least one key
echo '{ "appName": { "message": "My Extension" } }' > _locales/en/messages.json`}</CodeBlock>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Error: default_locale folder is missing from _locales/
              </h2>
              <p className="text-muted-foreground mb-4">
                A subtler variant: you have{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                declared and a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>{" "}
                folder, but the folder for the declared default locale is absent. For example,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                is <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">"en"</code>{" "}
                but only{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/de/
                </code>{" "}
                exists.
              </p>
              <ErrorBlock>
                Could not load extension from &lsquo;/path/to/my-extension&rsquo;.
                {"\n"}Catalog file is missing for locale en.
              </ErrorBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">Fix:</p>
              <CodeBlock>{`_locales/
├── en/                     ← must match default_locale exactly
│   └── messages.json
└── de/
    └── messages.json`}</CodeBlock>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Error: invalid locale code in default_locale
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome only accepts locale codes from its approved list. An unrecognised value in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                will fail validation.
              </p>
              <div className="space-y-3">
                <ComparisonRow
                  wrong={'"default_locale": "en-US"'}
                  right={'"default_locale": "en_US"'}
                  note="Hyphens are not allowed. Chrome uses underscores."
                />
                <ComparisonRow
                  wrong={'"default_locale": "english"'}
                  right={'"default_locale": "en"'}
                  note="Full language names are not valid. Use the two-letter ISO code."
                />
                <ComparisonRow
                  wrong={'"default_locale": "pt-BR"'}
                  right={'"default_locale": "pt_BR"'}
                  note="Region codes use underscore, not hyphen."
                />
              </div>
              <Callout type="info">
                The folder name inside{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales/</code>{" "}
                must match{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                exactly — same casing, same separator. If{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                is{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">"pt_BR"</code>,
                the folder must be named{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">pt_BR</code>,
                not <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">pt_br</code>{" "}
                or <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">PT_BR</code>.
              </Callout>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What default_locale controls at runtime
              </h2>
              <p className="text-muted-foreground mb-4">
                Beyond validation,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                defines the fallback chain Chrome uses when a locale is unavailable:
              </p>
              <CodeBlock>{`User locale: zh_TW (Traditional Chinese)

Chrome lookup order:
  1. _locales/zh_TW/messages.json   ← specific variant
  2. _locales/zh/messages.json      ← parent language (if zh_TW not found)
  3. _locales/en/messages.json      ← default_locale (if zh also not found)

Result: always returns a string, never throws.`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                This means you can ship a small set of locales and rely on{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                for the rest. Users whose language is not translated will see your source strings
                rather than a broken experience.
              </p>
              <Callout type="warning">
                The fallback only applies at the key level. If a key exists in the target locale
                file with an empty string value{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  {'"message": ""'}
                </code>
                , Chrome will return an empty string — it will not fall back to the default locale
                for that key. Always omit untranslated keys entirely, or remove the locale file
                altogether, rather than leaving empty{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">message</code>{" "}
                strings.
              </Callout>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How the Chrome Web Store validates default_locale
              </h2>
              <p className="text-muted-foreground mb-4">
                The Web Store runs the same manifest validation as Chrome itself when you upload a
                ZIP. Additionally, it checks that:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    default_locale
                  </code>{" "}
                  matches a folder in{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales/</code>.
                </ListItem>
                <ListItem>
                  Every{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    _locales/*/messages.json
                  </code>{" "}
                  file is valid JSON.
                </ListItem>
                <ListItem>
                  Every key used in{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    __MSG_key__
                  </code>{" "}
                  manifest substitutions exists in the{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    default_locale
                  </code>{" "}
                  messages.json.
                </ListItem>
              </ul>
              <p className="text-muted-foreground mt-4">
                Upload failures from these checks result in a rejection email with a message like
                &ldquo;Your item was found to have errors&rdquo; and a reference to the manifest
                field at fault.
              </p>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Removing i18n from an existing extension
              </h2>
              <p className="text-muted-foreground mb-4">
                If you decide to remove i18n support from an extension that previously had it, you
                must remove both sides of the pair together:
              </p>
              <CodeBlock>{`# 1. Remove default_locale from manifest.json
{
  "manifest_version": 3,
  "name": "My Extension",   ← plain string, not __MSG_appName__
  "description": "...",
  "version": "1.0.0"
  // no default_locale
}

# 2. Delete the _locales/ directory entirely
rm -rf _locales/`}</CodeBlock>
              <Callout type="warning">
                If you remove{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                but leave the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales/</code>{" "}
                folder on disk, Chrome will throw the &ldquo;default_locale is required&rdquo; error
                again. Both must go together.
              </Callout>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Quick reference</h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Situation</th>
                      <th className="text-left px-4 py-3 font-semibold">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {QUICK_REF.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground align-top">
                          {row.situation}
                        </td>
                        <td
                          className={`px-4 py-3 text-xs align-top ${row.ok ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}
                        >
                          {row.result}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Generate a validated _locales ZIP in minutes
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack validates your source{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                on upload — catching format errors before translation — and outputs a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                with correctly named folders ready to drop into your extension. No manifest errors,
                no rejected uploads. Pay once, no subscription.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Generate a valid _locales ZIP →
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

function ErrorBlock({ children }: { children: React.ReactNode }) {
  return (
    <pre className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed text-red-800 dark:text-red-300">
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

function RuleCard({
  rule,
  detail,
  type,
}: {
  rule: string;
  detail: string;
  type: "required" | "ok";
}) {
  return (
    <div
      className={`border rounded-lg p-4 ${type === "ok" ? "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20" : "border-border bg-card"}`}
    >
      <p className="font-semibold text-sm mb-1">
        <code className="font-mono">{rule.split("→")[0]}</code>
        <span className="text-muted-foreground">→</span>
        <span className={type === "ok" ? "text-green-700 dark:text-green-400" : ""}>
          {rule.split("→")[1]}
        </span>
      </p>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

function ComparisonRow({ wrong, right, note }: { wrong: string; right: string; note: string }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <div className="flex flex-col sm:flex-row gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-red-500 text-xs font-bold shrink-0">✗</span>
          <code className="text-xs font-mono bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 px-2 py-0.5 rounded">
            {wrong}
          </code>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-green-500 text-xs font-bold shrink-0">✓</span>
          <code className="text-xs font-mono bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded">
            {right}
          </code>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

function ListItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="text-muted-foreground mt-1 shrink-0">•</span>
      <span>{children}</span>
    </li>
  );
}

const QUICK_REF = [
  {
    situation: "_locales/ present + default_locale declared",
    result: "Valid — i18n is active",
    ok: true,
  },
  {
    situation: "Neither _locales/ nor default_locale",
    result: "Valid — non-i18n extension",
    ok: true,
  },
  {
    situation: "_locales/ present, default_locale missing",
    result: "Error: default_locale is required",
    ok: false,
  },
  {
    situation: "default_locale declared, _locales/ missing",
    result: "Error: _locales directory missing",
    ok: false,
  },
  {
    situation: "default_locale folder absent from _locales/",
    result: "Error: Catalog file is missing for locale {code}",
    ok: false,
  },
  {
    situation: 'default_locale value uses hyphen (e.g. "en-US")',
    result: "Error: invalid locale code",
    ok: false,
  },
  {
    situation: "__MSG_key__ references key missing from default_locale",
    result: "Web Store rejection / runtime empty string",
    ok: false,
  },
  {
    situation: "Translated file has empty message string",
    result: "Returns empty string — does not fall back",
    ok: false,
  },
];
