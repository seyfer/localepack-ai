import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/nextjs-i18n-next-intl-vs-react-i18next" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "Next.js i18n: next-intl vs react-i18next vs i18next",
    description:
      "Practical comparison of the three leading Next.js i18n libraries — next-intl, react-i18next, and i18next — covering App Router support, file format, TypeScript safety, pluralization, and when to pick each one.",
    alternates,
    openGraph: {
      title: "Next.js i18n: next-intl vs react-i18next vs i18next",
      description:
        "Practical comparison of next-intl, react-i18next, and i18next for Next.js — App Router support, file format, TypeScript safety, and when to pick each.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function NextjsI18nComparison({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "Next.js i18n: next-intl vs react-i18next vs i18next",
    datePublished: "2026-03-07",
    dateModified: "2026-03-07",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "Next.js i18n: next-intl vs react-i18next vs i18next",
    ARTICLE_PATH,
    undefined,
    locale,
  );

  // JSON-LD scripts — static constants only, no user input
  const breadcrumbJson = serializeJsonLd(breadcrumbList);
  const articleJson = serializeJsonLd(articleJsonLd);

  return (
    <>
      {}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
      {}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJson }} />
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
            <span className="text-foreground">Next.js i18n comparison</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-07" className="text-sm text-muted-foreground block mb-4">
              March 7, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Next.js i18n: next-intl vs react-i18next vs i18next
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Three libraries dominate Next.js localization:{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">next-intl</code>,{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                react-i18next
              </code>
              , and{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">i18next</code>.
              Each uses JSON locale files — the only difference is how that JSON is loaded, typed,
              and delivered to components. This guide covers the practical differences so you can
              pick one and start shipping.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 — comparison table */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">At a glance</h2>
              <p className="text-muted-foreground mb-5">
                All three libraries read locale JSON files. The differences are in App Router
                compatibility, TypeScript ergonomics, and how much configuration they need out of
                the box.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold w-[38%]">Feature</th>
                      <th className="text-left px-4 py-3 font-semibold">next-intl</th>
                      <th className="text-left px-4 py-3 font-semibold">react-i18next</th>
                      <th className="text-left px-4 py-3 font-semibold">i18next</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs font-medium text-foreground">
                          {row.feature}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.nextIntl}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {row.reactI18next}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.i18next}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 2 — next-intl */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-1">next-intl</h2>
              <p className="text-xs text-muted-foreground font-mono mb-4">npm install next-intl</p>
              <p className="text-muted-foreground mb-4">
                next-intl is built specifically for Next.js. It is the only library in this
                comparison that works natively in React Server Components without a provider wrapper
                — messages are loaded on the server and passed to client components only when
                needed.
              </p>

              <h3 className="text-lg font-semibold mb-3">File format</h3>
              <p className="text-muted-foreground mb-3">
                Messages live in one JSON file per locale, typically at{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages/en.json
                </code>
                . Keys can be nested to any depth:
              </p>
              <CodeBlock>{`// messages/en.json
{
  "nav": {
    "home": "Home",
    "about": "About"
  },
  "home": {
    "title": "Welcome, {name}",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}`}</CodeBlock>

              <h3 className="text-lg font-semibold mt-6 mb-3">Usage in components</h3>
              <p className="text-muted-foreground mb-3">
                In a Server Component, call{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  getTranslations()
                </code>
                . In a Client Component, use the{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  useTranslations()
                </code>{" "}
                hook:
              </p>
              <CodeBlock>{`// app/[locale]/page.tsx — Server Component
import { getTranslations } from "next-intl/server";

export default async function HomePage() {
  const t = await getTranslations("home");
  return <h1>{t("title", { name: "Alice" })}</h1>;
}

// components/Nav.tsx — Client Component
"use client";
import { useTranslations } from "next-intl";

export function Nav() {
  const t = useTranslations("nav");
  return <nav>{t("home")}</nav>;
}`}</CodeBlock>

              <h3 className="text-lg font-semibold mt-6 mb-3">Middleware for locale routing</h3>
              <p className="text-muted-foreground mb-3">
                next-intl handles locale routing through Next.js middleware. A minimal setup
                redirects{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">/about</code> to{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">/en/about</code>{" "}
                automatically:
              </p>
              <CodeBlock>{`// middleware.ts
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};

// i18n/routing.ts
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "de", "fr", "ja"],
  defaultLocale: "en",
});`}</CodeBlock>

              <Callout type="info">
                next-intl uses ICU message syntax for pluralization and variable substitution — the
                same standard used by the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">Intl</code>{" "}
                browser API. This means plural rules are correct for all languages without extra
                configuration.
              </Callout>

              <h3 className="text-lg font-semibold mt-6 mb-3">TypeScript safety</h3>
              <p className="text-muted-foreground mb-3">
                next-intl can generate types from your default locale file so that{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  t(&quot;typo&quot;)
                </code>{" "}
                is a TypeScript error at build time. Add one type declaration:
              </p>
              <CodeBlock>{`// global.d.ts — wire up type-safe messages
import en from "@/messages/en.json";

declare global {
  type IntlMessages = typeof en;
}`}</CodeBlock>
            </section>

            {/* Section 3 — react-i18next */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-1">react-i18next</h2>
              <p className="text-xs text-muted-foreground font-mono mb-4">
                npm install react-i18next i18next
              </p>
              <p className="text-muted-foreground mb-4">
                react-i18next is the React binding layer for i18next — the most widely used i18n
                library in the JavaScript ecosystem. It has the largest community, the most plugins,
                and the longest track record. If your team already uses it in a non-Next.js project,
                carrying it into a Next.js app is straightforward.
              </p>

              <h3 className="text-lg font-semibold mb-3">File format</h3>
              <p className="text-muted-foreground mb-3">
                Locale files are organized by namespace — one JSON file per feature area or page.
                The default namespace is{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">translation</code>:
              </p>
              <CodeBlock>{`// public/locales/en/translation.json
{
  "nav_home": "Home",
  "nav_about": "About"
}

// public/locales/en/checkout.json
{
  "title": "Checkout",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}`}</CodeBlock>

              <p className="text-muted-foreground mt-4 mb-3">
                Keys are flat by convention, though nesting is supported. Plurals use a key-suffix
                pattern (
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_one</code>,{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_other</code>)
                rather than ICU syntax.
              </p>

              <h3 className="text-lg font-semibold mt-6 mb-3">Usage in components</h3>
              <CodeBlock>{`"use client";
import { useTranslation } from "react-i18next";

export function Nav() {
  const { t } = useTranslation(); // default namespace
  return <nav>{t("nav_home")}</nav>;
}

// Loading a specific namespace
export function CheckoutSummary({ count }: { count: number }) {
  const { t } = useTranslation("checkout");
  return <p>{t("items", { count })}</p>;
}`}</CodeBlock>

              <h3 className="text-lg font-semibold mt-6 mb-3">App Router setup</h3>
              <p className="text-muted-foreground mb-3">
                react-i18next works with the App Router, but Server Components cannot use hooks. The
                recommended approach is a server-side helper that calls the i18next core API
                directly:
              </p>
              <CodeBlock>{`// i18n.ts — shared config
import i18next from "i18next";
import { initReactI18next } from "react-i18next/initReactI18next";

i18next.use(initReactI18next).init({
  lng: "en",
  fallbackLng: "en",
  resources: {
    en: { translation: require("./public/locales/en/translation.json") },
    de: { translation: require("./public/locales/de/translation.json") },
  },
});

export default i18next;

// In a Server Component — use the core API directly
import i18n from "@/i18n";
const t = i18n.getFixedT("de");
return <h1>{t("nav_home")}</h1>;`}</CodeBlock>

              <Callout type="warning">
                For App Router projects starting fresh, next-intl requires less boilerplate and has
                better first-class RSC support. react-i18next shines in projects migrating from
                Pages Router or already sharing an i18next configuration across React Native or
                non-Next.js apps.
              </Callout>

              <h3 className="text-lg font-semibold mt-6 mb-3">
                The Trans component for rich content
              </h3>
              <p className="text-muted-foreground mb-3">
                react-i18next&rsquo;s{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">Trans</code>{" "}
                component handles translations that embed React elements — links, bold text, or
                icons inside a sentence:
              </p>
              <CodeBlock>{`// en/translation.json
{
  "tos_prompt": "By signing up you agree to our <1>Terms of Service</1>."
}

// Component
import { Trans } from "react-i18next";

<Trans
  i18nKey="tos_prompt"
  components={[<span />, <Link href="/terms" />]}
/>`}</CodeBlock>
              <p className="text-muted-foreground mt-3">
                next-intl offers a similar{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">rich()</code> API,
                but the Trans component is more expressive for complex markup.
              </p>
            </section>

            {/* Section 4 — i18next standalone */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-1">
                i18next (without react-i18next)
              </h2>
              <p className="text-xs text-muted-foreground font-mono mb-4">
                npm install i18next i18next-resources-to-backend
              </p>
              <p className="text-muted-foreground mb-4">
                i18next is the core library that react-i18next wraps. You can use it directly in
                Next.js Server Components and API routes without any React binding layer. This is
                useful when you need i18n in server-only code — middleware, API handlers, email
                templates, or PDF generation — without bringing in React hooks.
              </p>
              <CodeBlock>{`// lib/i18n-server.ts
import i18next from "i18next";
import resourcesToBackend from "i18next-resources-to-backend";

const i18n = i18next.createInstance();

await i18n
  .use(
    resourcesToBackend(
      (language: string, namespace: string) =>
        import(\`../public/locales/\${language}/\${namespace}.json\`),
    ),
  )
  .init({
    lng: "en",
    fallbackLng: "en",
    defaultNS: "translation",
  });

export default i18n;`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The file format is identical to react-i18next. The same JSON locale files work with
                both. Switching from standalone i18next to react-i18next later requires no locale
                file changes.
              </p>
            </section>

            {/* Section 5 — pluralization */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Pluralization: ICU vs key suffixes
              </h2>
              <p className="text-muted-foreground mb-4">
                The biggest difference in how you write locale files is pluralization syntax.
              </p>
              <div className="space-y-4">
                <div className="border border-border rounded-lg p-4">
                  <p className="text-sm font-semibold mb-2">next-intl: ICU message format</p>
                  <CodeBlock>{`// messages/en.json
{
  "items": "{count, plural, =0 {No items} one {# item} other {# items}}"
}

// messages/pl.json — Polish has four plural forms
{
  "items": "{count, plural, one {# element} few {# elementy} many {# elementów} other {# elementu}}"
}`}</CodeBlock>
                  <p className="text-xs text-muted-foreground mt-3">
                    All plural forms live in one key. ICU rules handle every language automatically
                    — no special configuration for Polish, Arabic, or Russian plural forms.
                  </p>
                </div>
                <div className="border border-border rounded-lg p-4">
                  <p className="text-sm font-semibold mb-2">
                    react-i18next / i18next: key suffix pattern
                  </p>
                  <CodeBlock>{`// public/locales/en/translation.json
{
  "items_zero": "No items",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}

// public/locales/pl/translation.json — Polish
{
  "items_one": "{{count}} element",
  "items_few": "{{count}} elementy",
  "items_many": "{{count}} elementów",
  "items_other": "{{count}} elementu"
}`}</CodeBlock>
                  <p className="text-xs text-muted-foreground mt-3">
                    Each plural form is a separate key. More verbose, but easier to hand to
                    translators who are unfamiliar with ICU syntax.
                  </p>
                </div>
              </div>
              <Callout type="info">
                Both formats are supported by LocalePack. Upload your source locale file and the
                output preserves whichever plural format your library expects — ICU tokens stay
                intact for next-intl, key suffix structure stays intact for react-i18next.
              </Callout>
            </section>

            {/* Section 6 — locale routing */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Locale routing in the App Router
              </h2>
              <p className="text-muted-foreground mb-4">
                Both next-intl and react-i18next work with the{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  app/[locale]/
                </code>{" "}
                dynamic segment. The locale is a route parameter; middleware detects the preferred
                locale and redirects accordingly.
              </p>
              <CodeBlock>{`// Recommended folder structure for App Router
app/
  [locale]/
    layout.tsx       ← wraps pages with locale context
    page.tsx
    about/
      page.tsx
  middleware.ts      ← detects and redirects to locale

messages/            ← locale files (next-intl convention)
  en.json
  de.json
  fr.json

// — OR —

public/
  locales/           ← locale files (react-i18next convention)
    en/
      translation.json
    de/
      translation.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                next-intl provides a middleware factory out of the box. With react-i18next you write
                the middleware yourself — typically a small function that reads{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  Accept-Language
                </code>
                , matches a supported locale, and rewrites the URL.
              </p>
            </section>

            {/* Section 7 — when to pick each */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Which one should you pick?</h2>
              <div className="space-y-4">
                <DecisionCard
                  library="next-intl"
                  color="blue"
                  bestFor="New App Router projects"
                  reasons={[
                    "Native React Server Component support — no provider needed in server layouts",
                    "Built-in middleware for locale routing with one function call",
                    "Type-safe message keys with zero extra tooling",
                    "ICU pluralization handles all language edge cases correctly out of the box",
                    "Smallest configuration surface for a greenfield Next.js app",
                  ]}
                  notIdealFor="Projects already running react-i18next, or codebases that share i18n config across React Native or non-Next.js apps"
                />
                <DecisionCard
                  library="react-i18next"
                  color="amber"
                  bestFor="Migrations from Pages Router, or multi-platform codebases"
                  reasons={[
                    "Largest ecosystem — plugins for HTTP backends, caching, language detection",
                    "Trans component for complex markup embedded inside translations",
                    "Same config works across React, React Native, and non-Next.js React apps",
                    "Namespace-based code splitting keeps bundle size down for large apps",
                    "Familiar API for teams already experienced with i18next",
                  ]}
                  notIdealFor="App Router projects starting fresh — RSC integration requires more setup than next-intl"
                />
                <DecisionCard
                  library="i18next (standalone)"
                  color="green"
                  bestFor="Server-only code that needs i18n"
                  reasons={[
                    "No React dependency — works in middleware, API routes, email templates",
                    "Same locale file format as react-i18next — easy to unify across your codebase",
                    "Initialize once, import and call anywhere on the server",
                  ]}
                  notIdealFor="Component trees — use react-i18next or next-intl for anything rendered in React"
                />
              </div>
            </section>

            {/* Section 8 — file format summary table */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Locale file format summary</h2>
              <p className="text-muted-foreground mb-4">
                All three libraries read plain JSON. The structural conventions differ:
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Library</th>
                      <th className="text-left px-4 py-3 font-semibold">Default path</th>
                      <th className="text-left px-4 py-3 font-semibold">Key style</th>
                      <th className="text-left px-4 py-3 font-semibold">Plural format</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3 text-xs font-mono text-foreground">next-intl</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                        messages/&#123;locale&#125;.json
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">Nested objects</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">ICU syntax</td>
                    </tr>
                    <tr className="border-b border-border bg-muted/20">
                      <td className="px-4 py-3 text-xs font-mono text-foreground">react-i18next</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                        public/locales/&#123;locale&#125;/&#123;ns&#125;.json
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">Flat or nested</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        Key suffixes (_one, _other)
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-xs font-mono text-foreground">i18next</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono">
                        Configurable
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">Flat or nested</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        Key suffixes (_one, _other)
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 9 — migration */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Migrating between libraries
              </h2>
              <p className="text-muted-foreground mb-4">
                The most common migration path is from next-i18next (Pages Router) to next-intl (App
                Router). Locale JSON files are reusable — next-intl reads nested JSON natively, so
                flat key structures from next-i18next can be imported directly. The main changes are
                in the calling code, not the locale files:
              </p>
              <div className="space-y-3">
                <MigrationRow
                  from="next-i18next useTranslation()"
                  to="next-intl useTranslations() — same call signature, different import"
                />
                <MigrationRow
                  from="i18next {{count}} interpolation in locale files"
                  to="next-intl {count} ICU interpolation — update your locale strings"
                />
                <MigrationRow
                  from="next-i18next serverSideTranslations() in getStaticProps"
                  to="next-intl getTranslations() — called directly inside the Server Component"
                />
                <MigrationRow
                  from="next.config.js i18n block (Pages Router only)"
                  to="next-intl middleware + routing config — the next.config.js i18n key is unused in App Router"
                />
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate your Next.js locale files with LocalePack
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack translates the JSON locale files used by next-intl, react-i18next, and
                i18next. Upload your source locale file — flat or nested, ICU or key-suffix plural
                format — and download a ready-to-use ZIP with one file per target language. No
                platform setup, no subscription. Upload once, pay once, download.
              </p>
              <Link
                href="/nextjs"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate Next.js locale files →
              </Link>
            </section>

            {/* Related guides */}
            <section>
              <h2 className="text-xl font-bold tracking-tight mb-4">Related guides</h2>
              <div className="grid gap-3">
                <RelatedLink
                  href="/guides/messages-json-format-explained"
                  title="messages.json format explained (with placeholders)"
                  description="The WebExtension messages.json format reference — different from Next.js locale JSON but useful context if you build both."
                />
                <RelatedLink
                  href="/guides/validate-messages-json"
                  title="Validate messages.json before shipping"
                  description="Validation scripts for required fields, missing keys across locales, and malformed placeholder syntax."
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

function DecisionCard({
  library,
  color,
  bestFor,
  reasons,
  notIdealFor,
}: {
  library: string;
  color: "blue" | "amber" | "green";
  bestFor: string;
  reasons: string[];
  notIdealFor: string;
}) {
  const accent =
    color === "blue"
      ? "border-blue-200 dark:border-blue-900"
      : color === "amber"
        ? "border-amber-200 dark:border-amber-900"
        : "border-green-200 dark:border-green-900";
  return (
    <div className={`border ${accent} rounded-xl p-5`}>
      <p className="font-semibold text-base font-mono mb-1">{library}</p>
      <p className="text-xs text-muted-foreground mb-3">
        <span className="font-medium text-foreground">Best for:</span> {bestFor}
      </p>
      <ul className="space-y-1.5 mb-3">
        {reasons.map((r, i) => (
          <li key={i} className="text-sm text-muted-foreground flex gap-2">
            <span className="shrink-0 mt-0.5 text-foreground/40">–</span>
            <span>{r}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground border-t border-border pt-3 mt-3">
        <span className="font-medium text-foreground">Not ideal for:</span> {notIdealFor}
      </p>
    </div>
  );
}

function MigrationRow({ from, to }: { from: string; to: string }) {
  return (
    <div className="border border-border rounded-lg p-4 grid gap-1">
      <div className="flex gap-2 text-xs">
        <span className="shrink-0 text-muted-foreground font-medium w-10">From</span>
        <code className="text-muted-foreground font-mono">{from}</code>
      </div>
      <div className="flex gap-2 text-xs">
        <span className="shrink-0 text-foreground font-medium w-10">To</span>
        <code className="text-foreground font-mono">{to}</code>
      </div>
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

const COMPARISON_ROWS = [
  {
    feature: "App Router (RSC) support",
    nextIntl: "Native — works in Server Components without a provider",
    reactI18next: "Yes, with extra setup — hooks only work in Client Components",
    i18next: "Yes — use the core API directly in server code",
  },
  {
    feature: "Pages Router support",
    nextIntl: "Yes (limited — App Router is the focus)",
    reactI18next: "First-class",
    i18next: "First-class",
  },
  {
    feature: "TypeScript safety",
    nextIntl: "Type-safe keys from your locale file with one type declaration",
    reactI18next: "Available via i18next-typescript plugin; more setup required",
    i18next: "Same as react-i18next",
  },
  {
    feature: "Plural format",
    nextIntl: "ICU message syntax",
    reactI18next: "Key suffixes (_one, _other, _many…)",
    i18next: "Key suffixes (_one, _other, _many…)",
  },
  {
    feature: "Variable interpolation",
    nextIntl: "ICU — {name}",
    reactI18next: "Mustache — {{name}}",
    i18next: "Mustache — {{name}}",
  },
  {
    feature: "Locale routing middleware",
    nextIntl: "Built in — one function call",
    reactI18next: "Write your own or use next-i18n-router",
    i18next: "Write your own",
  },
  {
    feature: "Namespace / code splitting",
    nextIntl: "Single file per locale (all keys loaded together)",
    reactI18next: "Multiple namespaces — load only what a page needs",
    i18next: "Multiple namespaces — load only what a page needs",
  },
  {
    feature: "Ecosystem / plugins",
    nextIntl: "Next.js-focused",
    reactI18next: "Large — HTTP backend, caching, language detection, formatters",
    i18next: "Same ecosystem as react-i18next",
  },
  {
    feature: "Bundle size (approx.)",
    nextIntl: "~14 kB gzipped",
    reactI18next: "~8 kB + i18next ~15 kB = ~23 kB gzipped",
    i18next: "~15 kB gzipped",
  },
  {
    feature: "Non-React usage (API routes, email)",
    nextIntl: "Limited — designed for React rendering",
    reactI18next: "Use the i18next core directly",
    i18next: "Yes — primary use case",
  },
];
