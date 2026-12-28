import Image from "next/image";
import Link from "next/link";
import { generateSuccessCaseBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/success-cases/devtoys-new-tab" as const;
const STORE_URL =
  "https://chromewebstore.google.com/detail/devtoys-new-tab/ikjakhlpigjeglhjjjbkoppgnfeloboi";

const LANGUAGES = [
  "Deutsch",
  "English",
  "Filipino",
  "Indonesia",
  "Kiswahili",
  "Melayu",
  "Nederlands",
  "Tiếng Việt",
  "Türkçe",
  "català",
  "dansk",
  "eesti",
  "español",
  "español (Latinoamérica)",
  "français",
  "hrvatski",
  "italiano",
  "latviešu",
  "lietuvių",
  "magyar",
  "norsk",
  "polski",
  "português (Brasil)",
  "português (Portugal)",
  "română",
  "slovenčina",
  "slovenščina",
  "suomi",
  "svenska",
  "čeština",
  "Ελληνικά",
  "български",
  "русский",
  "српски",
  "українська",
  "עברית",
  "العربية",
  "فارسی",
  "मराठी",
  "हिन्दी",
  "বাংলা",
  "ગુજરાતી",
  "தமிழ்",
  "తెలుగు",
  "ಕನ್ನಡ",
  "മലയാളം",
  "ไทย",
  "አማርኛ",
  "中文（中国）",
  "中文（台灣）",
  "日本語",
  "한국어",
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "DevToys New Tab: Chrome extension UI + store listing in 52 languages",
    description:
      "Case study: how the DevToys New Tab Chrome extension localized both its in-extension UI and its Chrome Web Store listing into 52 languages with LocalePack to reach a global audience.",
    alternates,
    openGraph: {
      title: "DevToys New Tab: Chrome extension UI + store listing in 52 languages",
      description:
        "How DevToys New Tab localized its in-extension UI and Chrome Web Store listing into 52 languages to reach a global audience.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function DevToysNewTabSuccessCase({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "DevToys New Tab: Chrome extension UI + store listing in 52 languages",
    datePublished: "2026-06-02",
    dateModified: "2026-06-02",
  });

  const breadcrumbList = generateSuccessCaseBreadcrumbList(
    "DevToys New Tab",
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
            <span className="text-foreground">DevToys New Tab</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-06-02" className="text-sm text-muted-foreground block mb-4">
              June 2, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              DevToys New Tab: a Chrome extension localized end-to-end in 52 languages
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              <a
                href={STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                DevToys New Tab
              </a>{" "}
              replaces the Chrome new-tab page with a dashboard of developer tools. To reach a
              global audience it needed both halves of a Chrome extension localized: the{" "}
              <strong>in-extension UI</strong> and the <strong>Chrome Web Store listing</strong>.
              LocalePack handled both — 52 languages each.
            </p>
          </header>

          <figure className="mb-10 overflow-hidden rounded-xl border border-border bg-muted">
            <Image
              src="/assets/success-cases/devtoys-new-tab.png"
              alt="DevToys New Tab Chrome extension localized into 52 languages"
              width={3024}
              height={1722}
              sizes="(max-width: 768px) 100vw, 42rem"
              className="h-auto w-full"
            />
          </figure>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Stats */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The numbers</h2>
              <div className="grid grid-cols-3 gap-4">
                <Stat value="52" label="UI languages" />
                <Stat value="52" label="Store-listing languages" />
                <Stat value="2" label="Surfaces localized" />
              </div>
            </section>

            {/* Why both halves matter */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Why a Chrome extension needs two translations
              </h2>
              <p className="text-muted-foreground mb-4">
                Localizing a Chrome extension is really two jobs, and most tools only do one:
              </p>
              <ol className="list-decimal space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>In-extension UI</strong> — the strings users see after install, stored in{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    _locales/&lt;lang&gt;/messages.json
                  </code>{" "}
                  and read at runtime via{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    chrome.i18n
                  </code>
                  . This is what makes the product feel native once a user has it.
                </li>
                <li>
                  <strong>Chrome Web Store listing</strong> — the title, summary, and description
                  shown <em>before</em> install. This is what makes the product{" "}
                  <em>discoverable</em>: the Store displays your listing in the visitor&rsquo;s
                  language and indexes it for native-language searches.
                </li>
              </ol>
              <p className="text-muted-foreground mt-4">
                DevToys New Tab localized <strong>both</strong> with LocalePack, so a user in any of
                52 languages finds it in their language on the Store and then uses it in their
                language after install.
              </p>
            </section>

            {/* SEO / discoverability */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What localization did for discoverability
              </h2>
              <p className="text-muted-foreground mb-4">
                A translated Chrome Web Store listing is one of the few SEO levers extension
                developers actually control. When the title and description exist in a user&rsquo;s
                language, the listing surfaces for native-language queries — &ldquo;nueva pestaña
                para desarrolladores&rdquo;, &ldquo;開発者 新しいタブ&rdquo; — where competition is
                a fraction of the English equivalent. Pair that with a UI that&rsquo;s already in
                their language, and the install-to-retention path stays friction-free from search
                result to daily use.
              </p>
              <Callout>
                Translating the store listing widens the top of the funnel (more impressions in more
                languages); translating the in-extension UI keeps the users you win (less churn from
                a foreign-language interface). Doing only one leaves half the value on the table.
              </Callout>
            </section>

            {/* The 52 languages */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The 52 languages</h2>
              <p className="text-muted-foreground mb-4">
                Both the UI and the store listing were delivered in the full set of languages
                LocalePack supports:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {LANGUAGES.map(lang => (
                  <span
                    key={lang}
                    className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </section>

            {/* How LocalePack helped */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">How LocalePack helped</h2>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>messages.json in, messages.json out.</strong> The in-extension strings
                  came back as a ready-to-extract{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                  tree with correctly named locale folders and every{" "}
                  <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                    $PLACEHOLDER$
                  </code>{" "}
                  token preserved.
                </li>
                <li>
                  <strong>Store-listing copy translated too.</strong> The same source ran through
                  the store-listing flow, producing title, summary, and description text for all 52
                  Chrome Web Store locales.
                </li>
                <li>
                  <strong>One pass, pay once.</strong> No TMS subscription and no per-language
                  busywork — upload, pay once, download both deliverables.
                </li>
              </ul>
            </section>

            {/* Takeaway */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Takeaway</h2>
              <p className="text-muted-foreground">
                For a Chrome extension, &ldquo;going international&rdquo; means localizing the
                listing
                <em> and</em> the UI. DevToys New Tab did both in 52 languages in a single workflow
                — turning a global, multilingual developer audience from a missed opportunity into
                the default.
              </p>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Localize your extension end-to-end
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Translate your{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                and your Chrome Web Store listing into up to 52 languages — placeholders preserved,
                locale folders named correctly, ready to ship. One payment, no subscription.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
                >
                  Translate my extension →
                </Link>
                <Link
                  href="/store-listing"
                  className="inline-flex items-center justify-center rounded-md border border-border text-sm font-medium px-4 py-2 hover:bg-accent transition-colors"
                >
                  Translate my store listing →
                </Link>
              </div>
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
