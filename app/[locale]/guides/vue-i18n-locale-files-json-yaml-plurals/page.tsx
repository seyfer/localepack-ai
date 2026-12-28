import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/vue-i18n-locale-files-json-yaml-plurals" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "vue-i18n locale files: JSON, YAML, pipe plurals, and {named} placeholders",
    description:
      "A complete reference for vue-i18n locale files: JSON and YAML formats, pipe-separated plurals, {named} placeholders, linked locale messages (@:key), SFC <i18n> blocks, and folder structure.",
    alternates,
    openGraph: {
      title: "vue-i18n locale files: JSON, YAML, pipe plurals, and {named} placeholders",
      description:
        "A complete reference for vue-i18n locale files: JSON and YAML formats, pipe-separated plurals, {named} placeholders, linked locale messages, and SFC i18n blocks.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function VueI18nLocaleFilesGuide({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "vue-i18n locale files: JSON, YAML, pipe plurals, and {named} placeholders",
    datePublished: "2026-03-24",
    dateModified: "2026-03-24",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "vue-i18n locale files: JSON, YAML, pipe plurals, and {named} placeholders",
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
            <span className="text-foreground">vue-i18n locale files</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-24" className="text-sm text-muted-foreground block mb-4">
              March 24, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              vue-i18n locale files: JSON, YAML, pipe plurals, and &#123;named&#125; placeholders
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">vue-i18n</code> is
              the standard i18n library for Vue 3 (and Nuxt via{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">@nuxtjs/i18n</code>
              ). It supports JSON and YAML locale files, pipe-separated plurals, named placeholders,
              and linked messages. Here is how each feature works — and the mistakes that trip
              people up.
            </p>
          </header>

          {/* Article body */}
          <div className="prose-content space-y-8 text-[15px] leading-7">
            {/* Section 1: Folder structure */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Folder structure</h2>
              <p className="text-muted-foreground mb-4">
                The most common layout is a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">locales/</code>{" "}
                directory with one file per locale. Each file contains every translation key for
                that language:
              </p>
              <CodeBlock>{`my-vue-app/
├── src/
│   ├── i18n.ts          ← createI18n() setup
│   └── ...
├── locales/
│   ├── en.json          ← English (source)
│   ├── de.json          ← German
│   ├── fr.json          ← French
│   └── ja.json          ← Japanese
└── package.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                In your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">i18n.ts</code>{" "}
                setup file, import each locale and pass it to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  createI18n()
                </code>
                :
              </p>
              <CodeBlock>{`import { createI18n } from 'vue-i18n'
import en from '../locales/en.json'
import de from '../locales/de.json'

const i18n = createI18n({
  locale: 'en',
  fallbackLocale: 'en',
  messages: { en, de },
})

export default i18n`}</CodeBlock>
              <Callout type="info">
                Nuxt projects using{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  @nuxtjs/i18n
                </code>{" "}
                auto-discover locale files from a configured directory — you typically only set the
                path in{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  nuxt.config.ts
                </code>
                .
              </Callout>
            </section>

            {/* Section 2: Basic JSON format */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Basic JSON format</h2>
              <p className="text-muted-foreground mb-4">
                Locale files can use flat keys or nested objects. vue-i18n resolves nested keys with
                dot notation:
              </p>
              <CodeBlock>{`{
  "hello": "Hello!",
  "nav": {
    "home": "Home",
    "about": "About us",
    "contact": "Contact"
  },
  "footer": {
    "copyright": "© 2026 My App"
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                In a Vue template, use{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$t()</code> to
                access any key:
              </p>
              <CodeBlock>{`<template>
  <h1>{{ $t('hello') }}</h1>
  <nav>
    <a href="/">{{ $t('nav.home') }}</a>
    <a href="/about">{{ $t('nav.about') }}</a>
  </nav>
  <footer>{{ $t('footer.copyright') }}</footer>
</template>`}</CodeBlock>
            </section>

            {/* Section 3: Named placeholders */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                &#123;named&#125; placeholders
              </h2>
              <p className="text-muted-foreground mb-4">
                vue-i18n uses <strong>single curly braces</strong> for named placeholders — not
                double braces like some other libraries:
              </p>
              <CodeBlock>{`{
  "welcome": "Welcome, {name}!",
  "itemsInCart": "You have {count} items in your cart.",
  "orderConfirm": "Order #{orderId} confirmed for {email}."
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Pass the values as the second argument to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$t()</code>:
              </p>
              <CodeBlock>{`<template>
  <p>{{ $t('welcome', { name: 'Alice' }) }}</p>
  <!-- Output: "Welcome, Alice!" -->

  <p>{{ $t('itemsInCart', { count: 3 }) }}</p>
  <!-- Output: "You have 3 items in your cart." -->
</template>`}</CodeBlock>
              <Callout type="warning">
                <strong>Single braces only.</strong> Writing{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  {"{{name}}"}
                </code>{" "}
                (double braces) will not work — vue-i18n expects{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  {"{name}"}
                </code>
                . Double braces are Vue template syntax, not vue-i18n syntax.
              </Callout>
            </section>

            {/* Section 4: Pipe-separated plurals */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Pipe-separated plurals</h2>
              <p className="text-muted-foreground mb-4">
                vue-i18n handles pluralization by splitting a single string on the pipe character{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">|</code>. The
                segments map to plural forms based on the count:
              </p>
              <CodeBlock>{`{
  "car": "car | cars",
  "apple": "no apples | one apple | {count} apples",
  "item": "no items | one item | {n} items"
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">How the segments are resolved:</p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <strong>Two segments</strong> (
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    &quot;car | cars&quot;
                  </code>
                  ): first for count 1, second for everything else.
                </ListItem>
                <ListItem>
                  <strong>Three segments</strong> (
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    &quot;no apples | one apple | &#123;count&#125; apples&quot;
                  </code>
                  ): first for 0, second for 1, third for 2+.
                </ListItem>
              </ul>
              <p className="text-muted-foreground mt-4">
                Use <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$t()</code>{" "}
                with a count parameter or the legacy{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$tc()</code>{" "}
                helper:
              </p>
              <CodeBlock>{`<template>
  <!-- Vue I18n v9+ (Composition API or Legacy) -->
  <p>{{ $t('apple', { count: 0 }) }}</p>
  <!-- Output: "no apples" -->

  <p>{{ $t('apple', { count: 1 }) }}</p>
  <!-- Output: "one apple" -->

  <p>{{ $t('apple', { count: 5 }) }}</p>
  <!-- Output: "5 apples" -->

  <!-- Legacy $tc() — still works but $t() with plural is preferred -->
  <p>{{ $tc('car', 2) }}</p>
  <!-- Output: "cars" -->
</template>`}</CodeBlock>
              <Callout type="info">
                The special placeholder{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">{"{n}"}</code>{" "}
                is automatically injected with the count value. You can also use any named
                placeholder like{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  {"{count}"}
                </code>{" "}
                and pass it explicitly.
              </Callout>
            </section>

            {/* Section 5: YAML support */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">YAML support</h2>
              <p className="text-muted-foreground mb-4">
                vue-i18n supports YAML locale files alongside JSON. The structure is identical —
                only the syntax differs. YAML is popular for its readability and lack of
                trailing-comma issues:
              </p>
              <CodeBlock>{`# locales/en.yaml
hello: Hello!
nav:
  home: Home
  about: About us
  contact: Contact
welcome: "Welcome, {name}!"
car: car | cars
apple: "no apples | one apple | {count} apples"`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                To use YAML, install{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  @intlify/unplugin-vue-i18n
                </code>{" "}
                (or the Vite/Webpack plugin) which handles YAML parsing at build time. Nuxt&rsquo;s{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  @nuxtjs/i18n
                </code>{" "}
                supports YAML out of the box.
              </p>
              <Callout type="warning">
                <strong>YAML quoting rule:</strong> strings containing pipes, colons, or curly
                braces should be quoted. Without quotes,{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  car: car | cars
                </code>{" "}
                works, but{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  {"welcome: Welcome, {name}!"}
                </code>{" "}
                will fail because of the braces. Always wrap complex values in double quotes.
              </Callout>
            </section>

            {/* Section 6: Linked locale messages */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Linked locale messages</h2>
              <p className="text-muted-foreground mb-4">
                The <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">@:key</code>{" "}
                syntax lets one message reference another, reducing duplication:
              </p>
              <CodeBlock>{`{
  "the_world": "the world",
  "dio": "DIO",
  "greeting": "hello, @:the_world!",
  "villainGreeting": "@:dio says @:greeting"
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  $t(&apos;greeting&apos;)
                </code>{" "}
                resolves to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  &quot;hello, the world!&quot;
                </code>
                . You can also apply modifiers to change the case of linked text:
              </p>
              <CodeBlock>{`{
  "homeAddress": "Home address",
  "missing498": "Please provide @.lower:homeAddress",
  "heading": "@.upper:homeAddress",
  "label": "@.capitalize:homeAddress"
}`}</CodeBlock>
              <ul className="space-y-2 text-muted-foreground mt-4">
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    @.upper:key
                  </code>{" "}
                  — converts the linked value to uppercase.
                </ListItem>
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    @.lower:key
                  </code>{" "}
                  — converts the linked value to lowercase.
                </ListItem>
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    @.capitalize:key
                  </code>{" "}
                  — capitalizes the first letter.
                </ListItem>
              </ul>
            </section>

            {/* Section 7: SFC i18n blocks */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">SFC &lt;i18n&gt; blocks</h2>
              <p className="text-muted-foreground mb-4">
                Vue Single File Components can embed translations directly using a custom{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  &lt;i18n&gt;
                </code>{" "}
                block. This keeps component-specific translations co-located with the component:
              </p>
              <CodeBlock>{`<template>
  <h1>{{ $t('title') }}</h1>
  <p>{{ $t('description') }}</p>
</template>

<script setup>
// component logic
</script>

<i18n>
{
  "en": {
    "title": "My Component",
    "description": "This component does something useful."
  },
  "de": {
    "title": "Meine Komponente",
    "description": "Diese Komponente macht etwas Nützliches."
  }
}
</i18n>`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  &lt;i18n&gt;
                </code>{" "}
                block also supports YAML by adding{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  lang=&quot;yaml&quot;
                </code>
                :
              </p>
              <CodeBlock>{`<i18n lang="yaml">
en:
  title: My Component
  description: This component does something useful.
de:
  title: Meine Komponente
  description: Diese Komponente macht etwas Nützliches.
</i18n>`}</CodeBlock>
              <Callout type="info">
                SFC{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  &lt;i18n&gt;
                </code>{" "}
                blocks require the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  @intlify/unplugin-vue-i18n
                </code>{" "}
                Vite or Webpack plugin. Without it the block is silently ignored.
              </Callout>
            </section>

            {/* Section 8: Common mistakes */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Common mistakes</h2>
              <div className="space-y-5">
                <MistakeItem
                  mistake="Forgetting spaces around pipes"
                  detail={
                    <>
                      Writing{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        &quot;car|cars&quot;
                      </code>{" "}
                      instead of{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        &quot;car | cars&quot;
                      </code>
                      . vue-i18n requires a space before and after each pipe for plural splitting.
                      Without spaces the entire string is treated as a single form.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Using double braces instead of single"
                  detail={
                    <>
                      Writing{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        {"{{name}}"}
                      </code>{" "}
                      in the locale file. vue-i18n uses{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        {"{name}"}
                      </code>{" "}
                      (single braces). Double braces are Vue template interpolation, not vue-i18n
                      syntax.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Mixing $t and $tc incorrectly"
                  detail={
                    <>
                      In vue-i18n v9+,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$t()</code>{" "}
                      handles pluralization when you pass a count parameter. The legacy{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$tc()</code>{" "}
                      still works but mixing the two in the same project leads to confusion. Pick
                      one and be consistent.
                    </>
                  }
                />
                <MistakeItem
                  mistake="YAML indentation errors"
                  detail={
                    <>
                      YAML is whitespace-sensitive. Using tabs instead of spaces, or inconsistent
                      indentation, silently breaks nested keys. Always use 2-space indentation and
                      validate with a YAML linter.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Unquoted YAML values with special characters"
                  detail={
                    <>
                      YAML values containing{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">{"{"}</code>,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">:</code>, or{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">#</code> must
                      be quoted. Without quotes,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        {"welcome: Welcome, {name}!"}
                      </code>{" "}
                      is a YAML parse error.
                    </>
                  }
                />
              </div>
            </section>

            {/* Section 9: Format comparison table */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                vue-i18n format at a glance
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="text-left px-4 py-2.5 font-semibold border-b border-border">
                        Feature
                      </th>
                      <th className="text-left px-4 py-2.5 font-semibold border-b border-border">
                        vue-i18n
                      </th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    {COMPARISON_ROWS.map(row => (
                      <tr key={row.feature} className="border-b border-border last:border-b-0">
                        <td className="px-4 py-2.5 font-medium text-foreground">{row.feature}</td>
                        <td className="px-4 py-2.5">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate your vue-i18n locale files with LocalePack
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack preserves pipe plurals (
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">car | cars</code>
                ), keeps every{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  {"{named}"}
                </code>{" "}
                placeholder intact, and supports both JSON and YAML. Upload your source locale,
                select target languages, and download ready-to-use translations. Pay once, no
                subscription.
              </p>
              <Link
                href="/vue"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate vue-i18n files →
              </Link>
            </section>

            {/* Related guides */}
            <section>
              <h2 className="text-xl font-bold tracking-tight mb-4">Related guides</h2>
              <div className="grid gap-3">
                <RelatedLink
                  href="/guides/i18next-json-format-namespaces-plurals"
                  title="i18next JSON format: namespaces, plurals, and interpolation"
                  description="The i18next locale file reference — namespace-based splitting, _plural suffixes, and {{interpolation}} syntax compared to vue-i18n."
                />
                <RelatedLink
                  href="/guides/nextjs-i18n-next-intl-vs-react-i18next"
                  title="Next.js i18n: next-intl vs react-i18next"
                  description="A side-by-side comparison of the two leading Next.js i18n libraries — useful if your Vue project also has a Next.js counterpart."
                />
              </div>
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

// --- Data ---

const COMPARISON_ROWS = [
  { feature: "File path", value: "locales/en.json or locales/en.yaml" },
  { feature: "Interpolation", value: "{named} single-brace placeholders" },
  { feature: "Plurals", value: 'Pipe-separated: "car | cars"' },
  { feature: "Linked messages", value: "@:key and @.modifier:key" },
  { feature: "SFC support", value: "<i18n> blocks in .vue files" },
  { feature: "YAML support", value: "Yes, via @intlify/unplugin-vue-i18n" },
  { feature: "Nested keys", value: "Yes, dot-notation access" },
];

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

function ListItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="text-muted-foreground mt-1 shrink-0">•</span>
      <span>{children}</span>
    </li>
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

function RelatedLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="block border border-border rounded-lg p-4 hover:border-primary/50 transition-colors group"
    >
      <p className="text-sm font-semibold group-hover:text-primary transition-colors mb-1">
        {title}
      </p>
      <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
    </Link>
  );
}
