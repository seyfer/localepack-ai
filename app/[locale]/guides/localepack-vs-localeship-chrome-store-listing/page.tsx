import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/localepack-vs-localeship-chrome-store-listing" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "LocalePack vs Localeship for Chrome Web Store Listing Translation",
    description:
      "Honest comparison of LocalePack and Localeship for Chrome Web Store listing translation. Both are pay-per-use tools — the key difference is that LocalePack also translates in-extension messages.json strings.",
    alternates,
    openGraph: {
      title: "LocalePack vs Localeship for Chrome Web Store Listing Translation",
      description:
        "Both LocalePack and Localeship translate Chrome Web Store listings. The main difference: LocalePack also handles in-extension messages.json strings. Honest breakdown for Chrome extension publishers.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function LocalePackVsLocaleship({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "LocalePack vs Localeship for Chrome Web Store Listing Translation",
    datePublished: "2026-03-26",
    dateModified: "2026-03-26",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "LocalePack vs Localeship for Chrome Web Store Listing Translation",
    ARTICLE_PATH,
    undefined,
    locale,
  );

  const breadcrumbJson = serializeJsonLd(breadcrumbList);
  const articleJson = serializeJsonLd(articleJsonLd);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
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
            <span className="text-foreground">LocalePack vs Localeship</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-26" className="text-sm text-muted-foreground block mb-4">
              March 26, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              LocalePack vs Localeship for Chrome Web Store Listing Translation
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Both LocalePack and Localeship translate Chrome Web Store listing copy — the name,
              short description, and full store description that users see before installing your
              extension. This guide covers how the two tools differ and which one fits your
              situation.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What Chrome Web Store listing translation involves
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome Web Store listing translation is separate from in-extension{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                localization. The store listing — the page that users see before they install your
                extension — has its own localization structure under{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>,
                but it contains marketing copy rather than UI strings:
              </p>
              <pre className="bg-muted/50 border border-border rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed text-foreground">
                <code>{`_locales/\n  en/\n    messages.json   ← store listing strings (name, description)\n  fr/\n    messages.json\n  de/\n    messages.json`}</code>
              </pre>
              <p className="text-muted-foreground mt-4 mb-4">
                The Chrome Web Store enforces strict character limits per locale:
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Field</th>
                      <th className="text-left px-4 py-3 font-semibold">Limit</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3 text-xs font-mono">name</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">75 characters</td>
                    </tr>
                    <tr className="border-b border-border bg-muted/20">
                      <td className="px-4 py-3 text-xs font-mono">short_description</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">132 characters</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-xs font-mono">description</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">16,000 characters</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4">
                Any translation tool handling CWS listings must enforce these limits per language —
                a translated name that exceeds 75 characters will fail Chrome Web Store validation.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What Localeship is built for
              </h2>
              <p className="text-muted-foreground mb-4">
                Localeship is a dedicated Chrome Web Store listing translation tool. It focuses
                specifically on translating the store page copy — name, short description, and full
                store description — rather than the in-extension UI strings.
              </p>
              <p className="text-muted-foreground mb-4">
                Their pitch is built around the install-growth angle:{" "}
                <em>&ldquo;70% of users never see your extension&rdquo;</em> and{" "}
                <em>&ldquo;52 languages × 3 fields = 156 copy-paste operations.&rdquo;</em> They
                offer a free tier to get started (verify current terms on localeship.com) and
                publish developer guides around Chrome extension growth and globalization.
              </p>
              <p className="text-muted-foreground mb-4">
                Their product is purpose-built for this specific workflow, and the existence of a
                focused competitor validates that store listing localization is a real, underserved
                need for extension publishers.
              </p>
              <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 rounded-lg p-4 text-sm leading-relaxed mt-4">
                If your only need is to translate the Chrome Web Store listing text (not the
                in-extension UI strings), Localeship is a legitimate, purpose-built option. This
                guide is an honest comparison, not a dismissal.
              </div>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How LocalePack handles the same job
              </h2>
              <p className="text-muted-foreground mb-5">
                LocalePack has a dedicated{" "}
                <Link
                  href="/store-listing"
                  className="underline underline-offset-2 hover:text-foreground transition-colors"
                >
                  Chrome Web Store listing translation module
                </Link>{" "}
                that covers the same workflow. You enter your listing text directly (no file upload
                needed), select target languages, pay once, and download a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>{" "}
                ZIP ready to upload to the Chrome Web Store.
              </p>
              <div className="space-y-3">
                <StepItem
                  number={1}
                  title="Enter your store listing text"
                  description="Type or paste your extension name (up to 75 chars), short description (up to 132 chars), and full store description (up to 16,000 chars). No file upload required for this module."
                />
                <StepItem
                  number={2}
                  title="Choose target languages"
                  description="Select from 52 supported locales. Character limits are enforced per language in the output — every translated name, short description, and full description is validated against CWS limits."
                />
                <StepItem
                  number={3}
                  title="Review the price and pay"
                  description="Pricing is shown before checkout based on field length and language count. One-time payment — no subscription, no account required."
                />
                <StepItem
                  number={4}
                  title="Download the _locales ZIP"
                  description="The ZIP contains a messages.json per locale, ready to drop into your extension's _locales/ folder. Character limits are enforced in every translation."
                />
              </div>
            </section>

            {/* Section 4 — The key difference */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The key difference</h2>
              <p className="text-muted-foreground mb-4">
                The meaningful difference between the two tools is not the store listing feature
                itself — both cover it. The difference is scope:
              </p>
              <div className="space-y-4">
                <ComparisonBlock
                  tool="Localeship"
                  items={[
                    "Dedicated store listing translation — purpose-built for CWS name, short description, and full description.",
                    "Focused feature set specifically around Chrome Web Store listing output.",
                    "Does not translate in-extension messages.json UI strings.",
                    "If your extension UI strings also need localization, you need a second tool.",
                  ]}
                />
                <ComparisonBlock
                  tool="LocalePack"
                  items={[
                    "Dedicated store listing module — covers name, short description, and full description with CWS character limits enforced.",
                    "Also covers in-extension messages.json translation (a separate module) — same platform, same one-time payment model.",
                    "If you need both store listing and in-extension string translation, both are available without switching tools.",
                    "52 supported locales, _locales/ ZIP output for both modules.",
                  ]}
                />
              </div>
              <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 rounded-lg p-4 text-sm leading-relaxed mt-4">
                Most extension publishers who translate their store listing also need to translate
                their in-extension UI strings. LocalePack covers both jobs in one place. If you only
                ever need store listing translation, either tool works.
              </div>
              <p className="text-muted-foreground mt-5">
                One thing to keep in mind: for store listing translation specifically, output
                quality matters as much as the feature set. Store listing copy is marketing language
                — a translated description that reads awkwardly or loses your tone will underperform
                even if it fits the character limits. When evaluating either tool, test the
                translated copy for your actual extension before committing.
              </p>
            </section>

            {/* Section 5 — Comparison table */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-5">Side-by-side comparison</h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold w-1/3">Feature</th>
                      <th className="text-left px-4 py-3 font-semibold w-1/3">Localeship</th>
                      <th className="text-left px-4 py-3 font-semibold w-1/3">LocalePack</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs font-semibold text-foreground">
                          {row.feature}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {row.localeship}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {row.localepack}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                Features verified as of March 2026. Verify current pricing and features on
                localeship.com before purchasing.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                When Localeship is the right tool
              </h2>
              <p className="text-muted-foreground mb-4">
                Localeship is a reasonable choice in these situations:
              </p>
              <div className="space-y-3">
                <ReasonRow
                  title="You only need store listing translation — nothing else"
                  description="If your extension's UI strings are already translated (or you handle them separately), and you only need a tool for the store listing copy, Localeship is a focused, purpose-built option for exactly that job."
                />
                <ReasonRow
                  title="You want a tool with deep CWS listing workflow expertise"
                  description="Localeship's entire product is built around the Chrome Web Store listing use case. If you prioritise a tool that specialises in this one workflow, their focus may align with your needs."
                />
                <ReasonRow
                  title="You found Localeship first and are satisfied with it"
                  description="Both tools do the store listing translation job. If Localeship already works for you and you don't need in-extension string translation, there is no compelling reason to switch."
                />
              </div>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                When LocalePack makes more sense
              </h2>
              <div className="space-y-3">
                <ReasonRow
                  title="You need both store listing and in-extension string translation"
                  description="Most extension publishers need both: the store page copy translated for the Chrome Web Store, and the UI strings (messages.json) translated for the extension itself. LocalePack covers both in one place with the same one-time payment model."
                />
                <ReasonRow
                  title="You publish on Chrome, Firefox, Edge, Safari, or Opera"
                  description="LocalePack has dedicated modules for each browser's extension format. If you ship on multiple browsers, you can translate in-extension strings for each platform without switching tools. Localeship focuses exclusively on the Chrome Web Store listing workflow."
                />
                <ReasonRow
                  title="You want a single ZIP output compatible with the full _locales/ structure"
                  description="LocalePack's store listing output uses the same _locales/ ZIP format as the in-extension module. If you later add in-extension string translation, the output structure is identical and familiar."
                />
                <ReasonRow
                  title="You want to see the price before doing anything"
                  description="LocalePack shows the exact cost for your text length and language selection before checkout — no account required to get a price."
                />
              </div>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Summary: which fits your situation
              </h2>
              <div className="space-y-3">
                <SummaryRow
                  situation="Only need store listing translation, in-extension strings already handled"
                  recommendation="Either tool works — both cover CWS listing translation."
                />
                <SummaryRow
                  situation="Need both store listing and in-extension messages.json translation"
                  recommendation="LocalePack — covers both workflows in one place."
                  highlight
                />
                <SummaryRow
                  situation="Publishing on multiple browsers (Chrome + Firefox + Edge)"
                  recommendation="LocalePack — dedicated modules for each browser extension format."
                  highlight
                />
                <SummaryRow
                  situation="Need translated store listing files in minutes with no account"
                  recommendation="LocalePack — enter text, select languages, pay once, download ZIP."
                  highlight
                />
                <SummaryRow
                  situation="Already using Localeship and happy with it"
                  recommendation="Stay with Localeship — no reason to switch if the job is already done."
                />
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate your Chrome Web Store listing
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Enter your extension name, short description, and store description — get a
                ready-to-upload{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales/</code>{" "}
                ZIP for 52 locales with character limits enforced. No account required. One-time
                payment.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/store-listing"
                  className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
                >
                  Translate my store listing →
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center rounded-md border border-border text-sm font-medium px-4 py-2 hover:bg-muted transition-colors"
                >
                  Translate extension messages.json →
                </Link>
              </div>
            </section>

            {/* Related guides */}
            <section>
              <h2 className="text-xl font-bold tracking-tight mb-4">Related guides</h2>
              <div className="grid gap-3">
                <RelatedLink
                  href="/guides/store-listing-vs-in-extension-i18n"
                  title="Store listing localization vs in-extension i18n"
                  description="Chrome Web Store listing content and in-extension messages.json are separate localization targets with different formats, tools, and pitfalls. This guide explains both."
                />
                <RelatedLink
                  href="/guides/localepack-vs-crowdin-messages-json"
                  title="LocalePack vs Crowdin for messages.json"
                  description="Crowdin is a full TMS with GitHub integration and subscription pricing. LocalePack is upload → pay once → download. Honest breakdown for browser extension developers."
                />
                <RelatedLink
                  href="/guides/localepack-vs-lokalise-chrome-extensions"
                  title="LocalePack vs Lokalise for Chrome Extensions"
                  description="Lokalise is a full localization platform with team workflows and subscription pricing. LocalePack is format-specific with no account and no subscription. See which fits your Chrome extension project."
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

function StepItem({
  number,
  title,
  description,
}: {
  number: number;
  title: string;
  description: string;
}) {
  return (
    <div className="border border-border rounded-lg p-4 flex gap-4">
      <span className="shrink-0 w-7 h-7 rounded-full bg-muted text-muted-foreground text-xs font-bold flex items-center justify-center mt-0.5">
        {number}
      </span>
      <div>
        <p className="font-semibold text-sm mb-1">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function ComparisonBlock({ tool, items }: { tool: string; items: string[] }) {
  return (
    <div className="border border-border rounded-xl p-5">
      <p className="text-xs font-semibold text-muted-foreground mb-3">{tool}</p>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-muted-foreground">
            <span className="shrink-0 text-muted-foreground mt-0.5">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReasonRow({ title, description }: { title: string; description: string }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="font-semibold text-sm mb-1">{title}</p>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function SummaryRow({
  situation,
  recommendation,
  highlight,
}: {
  situation: string;
  recommendation: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`border rounded-lg p-4 ${highlight ? "border-primary/40 bg-primary/5" : "border-border"}`}
    >
      <p className="text-xs font-medium text-muted-foreground mb-1">{situation}</p>
      <p className="text-sm font-medium text-foreground">{recommendation}</p>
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
    feature: "Chrome Web Store listing translation",
    localeship: "Yes — core product focus",
    localepack: "Yes — dedicated store listing module",
  },
  {
    feature: "In-extension messages.json translation",
    localeship: "No",
    localepack: "Yes — separate module, same platform",
  },
  {
    feature: "Browser coverage",
    localeship: "Chrome Web Store only",
    localepack: "Chrome, Firefox, Edge, Safari, Opera",
  },
  {
    feature: "Account required",
    localeship: "Verify on localeship.com",
    localepack: "No",
  },
  {
    feature: "Pricing model",
    localeship: "Free tier available; pay-per-use above that (verify on localeship.com)",
    localepack: "One-time payment per job",
  },
  {
    feature: "CWS character limits enforced",
    localeship: "Yes — purpose-built for CWS",
    localepack: "Yes — name ≤75, short ≤132, description ≤16,000 chars",
  },
  {
    feature: "Output format",
    localeship: "_locales/ ZIP",
    localepack: "_locales/ ZIP",
  },
  {
    feature: "Input method",
    localeship: "Verify on localeship.com",
    localepack: "Text fields (name, short desc, full desc) — no file upload needed",
  },
  {
    feature: "Languages supported",
    localeship: "Verify on localeship.com",
    localepack: "52 locales",
  },
  {
    feature: "Price visible before checkout",
    localeship: "Verify on localeship.com",
    localepack: "Yes — shown before any payment",
  },
];
