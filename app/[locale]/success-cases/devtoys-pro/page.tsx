import Image from "next/image";
import Link from "next/link";
import { generateSuccessCaseBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/success-cases/devtoys-pro" as const;
const PROJECT_URL = "https://devtoys.pro/";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "DevToys.pro: 400% international traffic growth with LocalePack",
    description:
      "Case study: how the DevToys.pro developer-tools web app translated its entire UI into 52 languages with LocalePack — 5.8M tokens for $58.44 — and quadrupled its international organic traffic.",
    alternates,
    openGraph: {
      title: "DevToys.pro: 400% international traffic growth with LocalePack",
      description:
        "How DevToys.pro translated its UI into 52 languages for $58.44 and grew international organic traffic 400%.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function DevToysProSuccessCase({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "DevToys.pro: 400% international traffic growth with LocalePack",
    datePublished: "2026-06-02",
    dateModified: "2026-06-02",
  });

  const breadcrumbList = generateSuccessCaseBreadcrumbList(
    "DevToys.pro",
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
            <Link href="/success-cases" className="hover:text-foreground transition-colors">
              Success Cases
            </Link>
            <span>/</span>
            <span className="text-foreground">DevToys.pro</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-06-02" className="text-sm text-muted-foreground block mb-4">
              June 2, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              DevToys.pro: 400% international traffic growth across 52 languages
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              <a
                href={PROJECT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                DevToys.pro
              </a>{" "}
              is a popular web suite of developer utilities — formatters, converters, encoders, and
              generators. Its UI was English-only, which capped its reach with the large
              non-English-speaking developer audience. Here is how a single LocalePack run
              translated the whole app into 52 languages, what it cost, and what it did for
              international discoverability.
            </p>
          </header>

          <figure className="mb-10 overflow-hidden rounded-xl border border-border bg-muted">
            <Image
              src="/assets/success-cases/devtoys-pro.png"
              alt="DevToys.pro developer tools web app localized into 52 languages"
              width={3024}
              height={1724}
              sizes="(max-width: 768px) 100vw, 42rem"
              className="h-auto w-full"
            />
          </figure>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Stats */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The numbers</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Stat value="52" label="Languages" />
                <Stat value="400%" label="Intl. traffic growth" />
                <Stat value="$58.44" label="Total spend" />
                <Stat value="5.8M" label="Tokens translated" />
              </div>
              <p className="text-muted-foreground mt-4">
                The complete localization — every label, tooltip, and description across the entire
                DevToys.pro tool set — was translated in a single batch:{" "}
                <strong>5,838,788 tokens</strong> across <strong>4,477 OpenAI requests</strong>, for
                a total spend of <strong>$58.44</strong>. No subscription, no per-seat TMS pricing —
                one upload, one payment, one download.
              </p>
            </section>

            {/* The challenge */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The challenge</h2>
              <p className="text-muted-foreground mb-4">
                Developer tools have a global audience, but an English-only interface quietly
                filters it. A developer searching in Spanish for{" "}
                <em>&ldquo;convertidor JSON a YAML&rdquo;</em> or in Japanese for{" "}
                <em>&ldquo;JSON フォーマッター&rdquo;</em> is far more likely to land on — and stay
                on — a page that speaks their language. For a content-rich tools site, that
                translates directly into search visibility: every localized page is a new set of
                indexable, keyword-relevant URLs in a language with far less competition than
                English.
              </p>
              <p className="text-muted-foreground">
                Translating a UI of this size by hand, or running it through a full translation
                management system with a monthly subscription, was hard to justify for an indie
                project. The strings also had to come back in the exact JSON structure the app
                already used, with every interpolation placeholder preserved — not a loose
                spreadsheet export.
              </p>
            </section>

            {/* The approach */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">How LocalePack helped</h2>
              <p className="text-muted-foreground mb-4">
                The DevToys.pro source locale file was uploaded to LocalePack, which detected the
                format, counted tokens, and priced the job up front. It then translated the full
                string set into all 52 supported languages and returned ready-to-ship locale files
                in the same structure — placeholders intact, keys in sync across every language.
              </p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>One file in, all locales out.</strong> No per-language copy-paste, no
                  manual file wrangling — the translated locales dropped straight into the existing
                  i18n setup.
                </li>
                <li>
                  <strong>Structure and placeholders preserved.</strong> Interpolation tokens and
                  nested keys came back exactly as they went in, so the app rendered correctly in
                  every language without code changes.
                </li>
                <li>
                  <strong>Pay-once economics.</strong> The entire 52-language translation cost{" "}
                  <strong>$58.44</strong> as a one-time job — not a recurring platform bill.
                </li>
              </ul>
            </section>

            {/* The results */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The results</h2>
              <p className="text-muted-foreground mb-4">
                After shipping the 52-language UI, DevToys.pro saw{" "}
                <strong>international organic traffic grow by 400%</strong>. Localized pages started
                ranking for native-language queries in markets the English-only site had never
                reached, and visitors who arrived in their own language stayed and engaged instead
                of bouncing.
              </p>
              <Callout>
                Localization is one of the highest-leverage SEO moves a tools site can make: it
                multiplies your indexable surface area into dozens of lower-competition language
                markets at once. For DevToys.pro, a $58.44 one-time translation unlocked a 4× lift
                in international traffic.
              </Callout>
            </section>

            {/* Takeaway */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Takeaway</h2>
              <p className="text-muted-foreground">
                For a content- and UI-heavy web app, reaching an international audience isn&rsquo;t
                a massive engineering project — it&rsquo;s mostly a translation problem. DevToys.pro
                solved it for the price of a team lunch and turned its interface into 52 doorways
                for global developers to find it in their own language.
              </p>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate your app the same way
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Upload your locale file, see the exact price up front, and download translations in
                up to 52 languages — placeholders preserved, keys in sync, same structure you
                uploaded. One payment, no subscription.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my app →
              </Link>
            </section>

            {/* Back */}
            <div className="pt-4">
              <Link
                href="/success-cases"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Back to Success Cases
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// --- Small components used only in this article ---

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 text-center">
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function Callout({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-4 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm leading-relaxed text-foreground">
      {children}
    </div>
  );
}
