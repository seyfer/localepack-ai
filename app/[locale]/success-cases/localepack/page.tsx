import Image from "next/image";
import Link from "next/link";
import { generateSuccessCaseBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/success-cases/localepack" as const;
const PROJECT_URL = "https://localepack.app/";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "LocalePack localized itself into 52 languages — with LocalePack",
    description:
      "Case study: how LocalePack used its own tool to translate the entire LocalePack site into 52 languages — 2.9M tokens for $27.37 — to reach developers worldwide in their own language.",
    alternates,
    openGraph: {
      title: "LocalePack localized itself into 52 languages — with LocalePack",
      description:
        "How LocalePack translated its own site into 52 languages for $27.37 to reach a global developer audience.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function LocalePackSuccessCase({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "LocalePack localized itself into 52 languages — with LocalePack",
    datePublished: "2026-06-03",
    dateModified: "2026-06-03",
  });

  const breadcrumbList = generateSuccessCaseBreadcrumbList(
    "LocalePack",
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
            <span className="text-foreground">LocalePack</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-06-03" className="text-sm text-muted-foreground block mb-4">
              June 3, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              LocalePack localized itself into 52 languages — with LocalePack
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              The best proof that a localization tool works is using it on your own product. So we
              ran the entire{" "}
              <a
                href={PROJECT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                LocalePack
              </a>{" "}
              site — every landing page, FAQ, and guide intro — through LocalePack itself, and
              shipped it in 52 languages. Here is what it cost and why we did it.
            </p>
          </header>

          <figure className="mb-10 overflow-hidden rounded-xl border border-border bg-muted">
            <Image
              src="/assets/success-cases/localepack.png"
              alt="The LocalePack site localized into 52 languages with LocalePack"
              width={3024}
              height={1602}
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
                <Stat value="$27.37" label="Total spend" />
                <Stat value="2.9M" label="Tokens translated" />
                <Stat value="2,427" label="OpenAI requests" />
              </div>
              <p className="text-muted-foreground mt-4">
                Every label, button, FAQ answer, and guide intro across the LocalePack site was
                translated in one pass: <strong>2,863,428 tokens</strong> across{" "}
                <strong>2,427 OpenAI requests</strong>, for a total spend of <strong>$27.37</strong>
                . The same upload → pay once → download flow our customers use — run on ourselves.
              </p>
            </section>

            {/* The challenge */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The challenge</h2>
              <p className="text-muted-foreground mb-4">
                LocalePack sells localization to a worldwide developer audience — yet a site that
                only speaks English is a weak argument for going multilingual. Beyond credibility,
                there is the same SEO reality every product faces: a developer searching in German
                for <em>&ldquo;Chrome-Erweiterung übersetzen&rdquo;</em> or in Japanese for{" "}
                <em>&ldquo;next-intl 翻訳&rdquo;</em> is far more likely to find — and trust — a
                page written in their language. An English-only site simply never appears for most
                of those queries.
              </p>
              <p className="text-muted-foreground">
                The catch: our site is a Next.js{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">next-intl</code>{" "}
                app with thousands of message keys, interpolation placeholders, and a brand name
                that must never be translated. Hand-translating that into 52 languages, or paying a
                per-seat TMS subscription to do it, was never going to happen.
              </p>
            </section>

            {/* The approach */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">How LocalePack helped</h2>
              <p className="text-muted-foreground mb-4">
                We uploaded our own{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">en.json</code>{" "}
                message file to LocalePack — the exact same product our customers use. It detected
                the next-intl format, priced the job up front, and returned ready-to-ship locale
                files for all 52 languages in the same structure.
              </p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>Placeholders &amp; ICU preserved.</strong> Every{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    {"{count}"}
                  </code>{" "}
                  and plural rule came back intact, so the translated site rendered correctly with
                  no code changes.
                </li>
                <li>
                  <strong>The brand stayed the brand.</strong> &ldquo;LocalePack&rdquo; is kept
                  verbatim in every language — names aren&rsquo;t translated.
                </li>
                <li>
                  <strong>Pay-once economics.</strong> The full 52-language translation cost{" "}
                  <strong>$27.37</strong> as a one-time job — not a recurring platform bill.
                </li>
              </ul>
            </section>

            {/* The results */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The results</h2>
              <p className="text-muted-foreground mb-4">
                The site you are reading is the result: LocalePack now ships in 52 languages. Every
                landing page and guide became a set of native-language, indexable URLs that can rank
                for low-competition queries in markets an English-only site never reached — and
                visitors who arrive in their own language stay to read instead of bouncing.
              </p>
              <Callout>
                We dogfood our own product: LocalePack is localized with LocalePack. If it can
                translate our entire next-intl site into 52 languages for $27.37 — placeholders,
                plurals, and brand intact — it can do the same for yours.
              </Callout>
            </section>

            {/* Takeaway */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Takeaway</h2>
              <p className="text-muted-foreground">
                Reaching a global audience isn&rsquo;t a months-long engineering effort — it&rsquo;s
                mostly a translation problem with a price tag. We solved ours for the cost of a few
                coffees, and turned our own site into 52 doorways for developers to find LocalePack
                in their own language.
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
