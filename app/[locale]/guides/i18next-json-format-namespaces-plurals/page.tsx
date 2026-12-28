import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/i18next-json-format-namespaces-plurals" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "i18next JSON format: namespaces, {{placeholders}}, and _one/_other plurals",
    description:
      "A complete reference for the i18next JSON locale file format: namespace files, {{placeholder}} interpolation, _one/_other/_zero/_few/_many plural suffixes, context keys, $t() nesting, and folder structure.",
    alternates,
    openGraph: {
      title: "i18next JSON format: namespaces, {{placeholders}}, and _one/_other plurals",
      description:
        "A complete reference for the i18next JSON locale file format: namespace files, {{placeholder}} interpolation, _one/_other plural suffixes, context keys, and $t() nesting.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function I18nextJsonFormatGuide({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "i18next JSON format: namespaces, {{placeholders}}, and _one/_other plurals",
    datePublished: "2026-03-24",
    dateModified: "2026-03-24",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "i18next JSON format: namespaces, {{placeholders}}, and _one/_other plurals",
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
            <span className="text-foreground">i18next JSON format</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-24" className="text-sm text-muted-foreground block mb-4">
              March 24, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              i18next JSON format: namespaces, {"{{placeholders}}"}, and _one/_other plurals
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              i18next is the most popular JavaScript i18n framework. Its JSON locale files support
              namespaces, double-brace interpolation, CLDR plural suffixes, context variants, and
              cross-key references. Here is a complete guide to the format — with examples for every
              feature.
            </p>
          </header>

          {/* Article body */}
          <div className="prose-content space-y-8 text-[15px] leading-7">
            {/* Section 1 — Folder structure */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Folder structure</h2>
              <p className="text-muted-foreground mb-4">
                i18next organises locale files by language and namespace. Each namespace is a
                separate JSON file inside a language folder:
              </p>
              <CodeBlock>{`locales/
├── en/
│   ├── common.json        ← default namespace
│   ├── dashboard.json
│   └── validation.json
├── de/
│   ├── common.json
│   ├── dashboard.json
│   └── validation.json
└── ja/
    ├── common.json
    ├── dashboard.json
    └── validation.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The folder name matches the language code (
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">en</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">de</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">ja</code>) and
                each file name is the namespace (
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">common</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">dashboard</code>
                ). This path pattern is configured in the i18next backend:
              </p>
              <CodeBlock>{`backend: {
  loadPath: '/locales/{{lng}}/{{ns}}.json',
}`}</CodeBlock>
            </section>

            {/* Section 2 — Basic JSON format */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Basic JSON format</h2>
              <p className="text-muted-foreground mb-4">
                i18next supports both flat and nested keys. Flat keys use a dot separator by
                default, while nested keys use standard JSON nesting:
              </p>
              <CodeBlock>{`{
  "welcome": "Welcome back!",
  "nav.home": "Home",
  "nav.settings": "Settings"
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">The equivalent nested version:</p>
              <CodeBlock>{`{
  "welcome": "Welcome back!",
  "nav": {
    "home": "Home",
    "settings": "Settings"
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Both forms resolve identically with{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  t(&quot;nav.home&quot;)
                </code>
                . The nested version is more common in larger projects because it groups related
                keys visually.
              </p>
            </section>

            {/* Section 3 — Interpolation */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                {"{{placeholder}}"} interpolation
              </h2>
              <p className="text-muted-foreground mb-4">
                Dynamic values are inserted with double curly braces. The variable name inside the
                braces must match the key you pass to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">t()</code>:
              </p>
              <CodeBlock>{`{
  "greeting": "Hello, {{name}}!",
  "itemCount": "You have {{count}} items in your cart."
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">Usage in code:</p>
              <CodeBlock>{`t('greeting', { name: 'Alice' })
// → "Hello, Alice!"

t('itemCount', { count: 5 })
// → "You have 5 items in your cart."`}</CodeBlock>
              <Callout type="info">
                i18next uses double braces{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">{"{{}}"}</code>{" "}
                by default. Single braces{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">{"{}"}</code>{" "}
                will be treated as literal text, not interpolation. This is a common mistake when
                coming from ICU MessageFormat.
              </Callout>
            </section>

            {/* Section 4 — Plural keys */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Plural keys: _one, _other, _zero, _few, _many
              </h2>
              <p className="text-muted-foreground mb-4">
                i18next uses CLDR plural categories as key suffixes. When you pass a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">count</code>{" "}
                option, i18next automatically picks the right suffix for the current language.
              </p>
              <p className="text-muted-foreground mb-4">
                <strong>English</strong> uses two forms —{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_one</code> and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_other</code>:
              </p>
              <CodeBlock>{`{
  "message_one": "You have {{count}} message",
  "message_other": "You have {{count}} messages"
}`}</CodeBlock>
              <CodeBlock>{`t('message', { count: 1 })  // → "You have 1 message"
t('message', { count: 5 })  // → "You have 5 messages"
t('message', { count: 0 })  // → "You have 0 messages"`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                <strong>Polish</strong> has four forms —{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_one</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_few</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_many</code>, and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_other</code>:
              </p>
              <CodeBlock>{`{
  "message_one": "Masz {{count}} wiadomość",
  "message_few": "Masz {{count}} wiadomości",
  "message_many": "Masz {{count}} wiadomości",
  "message_other": "Masz {{count}} wiadomości"
}`}</CodeBlock>
              <Callout type="warning">
                <strong>Rule:</strong> Every plural key set must include{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_other</code>.
                It is the required fallback. Omitting it causes i18next to return the raw key name
                instead of a translated string.
              </Callout>
            </section>

            {/* Section 5 — Namespaces in practice */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Namespaces in practice</h2>
              <p className="text-muted-foreground mb-4">
                Namespaces let you split translations into logical groups. You configure them in the
                i18next init call:
              </p>
              <CodeBlock>{`import i18next from 'i18next';

i18next.init({
  lng: 'en',
  ns: ['common', 'dashboard', 'validation'],
  defaultNS: 'common',
  backend: {
    loadPath: '/locales/{{lng}}/{{ns}}.json',
  },
});`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                To reference a key from a specific namespace, prefix with the namespace name and a
                colon:
              </p>
              <CodeBlock>{`t('dashboard:stats.totalUsers')
t('validation:email.invalid')
t('welcome') // uses defaultNS → common.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                With react-i18next, you can bind a component to a namespace via the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  useTranslation
                </code>{" "}
                hook:
              </p>
              <CodeBlock>{`import { useTranslation } from 'react-i18next';

function Dashboard() {
  const { t } = useTranslation('dashboard');

  return <h1>{t('stats.totalUsers')}</h1>;
  // reads from locales/en/dashboard.json → stats.totalUsers
}`}</CodeBlock>
            </section>

            {/* Section 6 — Context-based keys */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Context-based keys</h2>
              <p className="text-muted-foreground mb-4">
                Context lets you vary a translation based on a non-numeric dimension — gender,
                formality, or any custom category. Add a suffix with an underscore:
              </p>
              <CodeBlock>{`{
  "friend": "A friend",
  "friend_male": "A boyfriend",
  "friend_female": "A girlfriend"
}`}</CodeBlock>
              <CodeBlock>{`t('friend', { context: 'male' })    // → "A boyfriend"
t('friend', { context: 'female' })  // → "A girlfriend"
t('friend')                         // → "A friend"`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                You can combine context with plurals. i18next resolves the most specific key first:
              </p>
              <CodeBlock>{`{
  "friend_male_one": "{{count}} boyfriend",
  "friend_male_other": "{{count}} boyfriends",
  "friend_female_one": "{{count}} girlfriend",
  "friend_female_other": "{{count}} girlfriends"
}`}</CodeBlock>
              <CodeBlock>{`t('friend', { context: 'female', count: 3 })
// → "3 girlfriends"`}</CodeBlock>
            </section>

            {/* Section 7 — Nesting and $t() */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Nesting and $t() references
              </h2>
              <p className="text-muted-foreground mb-4">
                You can reference another translation key inside a value using the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$t()</code>{" "}
                syntax. This avoids duplicating shared strings:
              </p>
              <CodeBlock>{`{
  "appName": "LocalePack",
  "welcomeBanner": "Welcome to $t(appName)!",
  "footerCopy": "© 2026 $t(appName). All rights reserved."
}`}</CodeBlock>
              <CodeBlock>{`t('welcomeBanner')
// → "Welcome to LocalePack!"

t('footerCopy')
// → "© 2026 LocalePack. All rights reserved."`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Nesting works across namespaces too:{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  $t(common:appName)
                </code>{" "}
                resolves the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">appName</code>{" "}
                key from the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">common</code>{" "}
                namespace.
              </p>
            </section>

            {/* Section 8 — Common mistakes */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Common mistakes</h2>
              <div className="space-y-5">
                <MistakeItem
                  mistake="Missing _other plural key"
                  detail={
                    <>
                      Defining{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        message_one
                      </code>{" "}
                      without{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        message_other
                      </code>
                      . i18next requires{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_other</code>{" "}
                      as the fallback for every plural set. Without it, counts other than 1 return
                      the raw key name.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Single braces instead of double braces"
                  detail={
                    <>
                      Writing{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        {"{name}"}
                      </code>{" "}
                      instead of{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        {"{{name}}"}
                      </code>
                      . i18next&rsquo;s default interpolation requires double braces. Single braces
                      are treated as literal text and the variable is never replaced.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Mismatched namespace file names"
                  detail={
                    <>
                      Naming the file{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        Dashboard.json
                      </code>{" "}
                      but configuring the namespace as{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        dashboard
                      </code>
                      . File names are case-sensitive on Linux. The namespace name must exactly
                      match the JSON file name (without extension).
                    </>
                  }
                />
                <MistakeItem
                  mistake="Forgetting to pass count for plurals"
                  detail={
                    <>
                      Calling{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        t(&quot;message&quot;)
                      </code>{" "}
                      without{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        {"{ count: n }"}
                      </code>
                      . Without the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">count</code>{" "}
                      option, i18next cannot determine which plural form to use and falls back to
                      the base key — which may not exist in a plural-only set.
                    </>
                  }
                />
              </div>
            </section>

            {/* Section 9 — Format summary table */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Format summary</h2>
              <div className="overflow-x-auto border border-border rounded-lg">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Feature</th>
                      <th className="text-left px-4 py-3 font-semibold">i18next</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-b border-border">
                      <td className="px-4 py-3">File path</td>
                      <td className="px-4 py-3 font-mono text-xs">{"locales/{lng}/{ns}.json"}</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3">Interpolation</td>
                      <td className="px-4 py-3 font-mono text-xs">{"{{variable}}"}</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3">Plurals</td>
                      <td className="px-4 py-3 font-mono text-xs">
                        _one, _other, _zero, _few, _many
                      </td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3">Context</td>
                      <td className="px-4 py-3 font-mono text-xs">{"key_{context}"}</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3">Nesting</td>
                      <td className="px-4 py-3 font-mono text-xs">$t(otherKey)</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3">Namespace separator</td>
                      <td className="px-4 py-3 font-mono text-xs">: (colon)</td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3">Key nesting</td>
                      <td className="px-4 py-3 font-mono text-xs">
                        . (dot) or nested JSON objects
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3">Default namespace</td>
                      <td className="px-4 py-3 font-mono text-xs">translation (configurable)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate your i18next namespace files with LocalePack
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Upload your namespace JSON files and LocalePack translates them while preserving
                every{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  {"{{placeholder}}"}
                </code>
                , <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_one</code>/
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_other</code>{" "}
                plural keys, and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$t()</code> nesting
                references. Download a ready-to-use locales folder in minutes. Pay once, no
                subscription.
              </p>
              <Link
                href="/i18next"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Try LocalePack for i18next →
              </Link>
            </section>

            {/* Related guides */}
            <section className="mt-8">
              <h2 className="text-lg font-bold tracking-tight mb-4">Related guides</h2>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/guides/nextjs-i18n-next-intl-vs-react-i18next"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
                  >
                    Next.js i18n: next-intl vs react-i18next
                  </Link>
                </li>
                <li>
                  <Link
                    href="/guides/vue-i18n-locale-files-json-yaml-plurals"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
                  >
                    Vue I18n locale files: JSON, YAML, and plurals
                  </Link>
                </li>
              </ul>
            </section>

            {/* Back to guides */}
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
