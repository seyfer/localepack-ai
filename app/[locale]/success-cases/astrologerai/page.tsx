import Image from "next/image";
import Link from "next/link";
import { generateSuccessCaseBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/success-cases/astrologerai" as const;
const PROJECT_URL = "https://astrologerai.app/";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "AstrologerAI: an AI astrology app localized into 52 languages with LocalePack",
    description:
      "Case study: how the AstrologerAI app translated its entire experience into 52 languages with LocalePack — 6.3M tokens for $58.73 — to reach a worldwide audience in their own language.",
    alternates,
    openGraph: {
      title: "AstrologerAI: an AI astrology app localized into 52 languages with LocalePack",
      description:
        "How AstrologerAI translated its full experience into 52 languages for $58.73 to reach a global audience.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function AstrologerAISuccessCase({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "AstrologerAI: an AI astrology app localized into 52 languages with LocalePack",
    datePublished: "2026-06-05",
    dateModified: "2026-06-05",
  });

  const breadcrumbList = generateSuccessCaseBreadcrumbList(
    "AstrologerAI",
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
            <span className="text-foreground">AstrologerAI</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-06-05" className="text-sm text-muted-foreground block mb-4">
              June 5, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              AstrologerAI: an AI astrology app localized into 52 languages
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              <a
                href={PROJECT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                AstrologerAI
              </a>{" "}
              is an AI-powered astrology app — personalized horoscopes, birth-chart readings, and
              conversational guidance. Astrology is a deeply personal, deeply global subject, and an
              English-only experience left most of that worldwide audience out. Here is how
              LocalePack translated the whole app into 52 languages, what it cost, and why it
              mattered.
            </p>
          </header>

          <figure className="mb-10 overflow-hidden rounded-xl border border-border bg-muted">
            <Image
              src="/assets/success-cases/astrologerai.png"
              alt="AstrologerAI AI astrology app localized into 52 languages"
              width={1920}
              height={1093}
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
                <Stat value="$58.73" label="Total spend" />
                <Stat value="6.3M" label="Tokens translated" />
                <Stat value="4,653" label="OpenAI requests" />
              </div>
              <p className="text-muted-foreground mt-4">
                The complete AstrologerAI experience — every screen, prompt, reading template, and
                piece of guidance copy — was translated in one pass:{" "}
                <strong>6,253,685 tokens</strong> across <strong>4,653 OpenAI requests</strong>, for
                a total spend of <strong>$58.73</strong>. No subscription, no per-seat TMS pricing —
                one upload, one payment, one download.
              </p>
            </section>

            {/* The challenge */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The challenge</h2>
              <p className="text-muted-foreground mb-4">
                Astrology has an enormous, overwhelmingly non-English audience — readers in Brazil,
                India, Indonesia, Spain, Turkey, and dozens of other markets search for horoscopes
                and birth-chart readings in their own language every day. A person looking in
                Portuguese for <em>&ldquo;horóscopo do dia&rdquo;</em> or in Hindi for{" "}
                <em>&ldquo;कुंडली विश्लेषण&rdquo;</em> wants an app that speaks to them, not a
                translated afterthought. An English-only experience simply never reaches most of
                them.
              </p>
              <p className="text-muted-foreground">
                But AstrologerAI is a large app: thousands of strings spanning UI, onboarding, and
                long-form reading templates, all with interpolation placeholders that had to survive
                translation intact. Hand-translating that into 52 languages, or paying a recurring
                translation-management subscription to do it, was never realistic for a lean product
                team.
              </p>
            </section>

            {/* The approach */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">How LocalePack helped</h2>
              <p className="text-muted-foreground mb-4">
                The AstrologerAI source locale files were uploaded to LocalePack, which detected the
                format, counted tokens, and priced the job up front. It then translated the full
                string set into all 52 supported languages and returned ready-to-ship locale files
                in the same structure — placeholders intact, keys in sync across every language.
              </p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>One upload, all locales out.</strong> No per-language copy-paste, no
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
                  <strong>$58.73</strong> as a one-time job — not a recurring platform bill.
                </li>
              </ul>
            </section>

            {/* The results */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The results</h2>
              <p className="text-muted-foreground mb-4">
                Shipping in 52 languages turned AstrologerAI from an English-only product into one
                that meets users where they are. New visitors arrive to onboarding, horoscopes, and
                readings already in their native language — which lifts trust, conversion, and
                retention in markets the app could never properly serve before, and opens each of
                those languages as its own discoverable surface in app stores and search.
              </p>
              <Callout>
                Localization is one of the highest-leverage growth moves a consumer app can make: it
                multiplies your addressable audience across dozens of markets at once. For
                AstrologerAI, a $58.73 one-time translation unlocked 52 languages of global reach.
              </Callout>
            </section>

            {/* Takeaway */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Takeaway</h2>
              <p className="text-muted-foreground">
                For a consumer app with a worldwide audience, going global isn&rsquo;t a massive
                engineering project — it&rsquo;s mostly a translation problem. AstrologerAI solved
                it in a single LocalePack run and turned its experience into 52 native-language
                doorways for people everywhere to find their stars in their own words.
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
