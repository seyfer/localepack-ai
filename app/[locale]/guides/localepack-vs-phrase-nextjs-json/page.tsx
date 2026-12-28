import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/localepack-vs-phrase-nextjs-json" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "LocalePack vs Phrase for Next.js JSON Translation – Which fits your project?",
    description:
      "Honest comparison of LocalePack and Phrase Strings for Next.js locale JSON translation. Phrase is a full TMS with team workflows and a per-seat subscription; LocalePack is upload → pay once → download. See which fits your workflow.",
    alternates,
    openGraph: {
      title: "LocalePack vs Phrase for Next.js JSON Translation",
      description:
        "Phrase Strings is a full TMS requiring account setup, project config, and a per-seat subscription. LocalePack is upload → pay once → download. Honest breakdown for Next.js developers.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function LocalePackVsPhrase({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "LocalePack vs Phrase for Next.js JSON Translation – Which fits your project?",
    datePublished: "2026-03-25",
    dateModified: "2026-03-25",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "LocalePack vs Phrase for Next.js JSON Translation",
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
            <span className="text-foreground">LocalePack vs Phrase</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-25" className="text-sm text-muted-foreground block mb-4">
              March 25, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              LocalePack vs Phrase for Next.js JSON Translation
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Phrase Strings is a mature, enterprise-grade translation management platform.
              LocalePack is a format-specific translation tool with no subscription. This guide
              compares both for the specific job of translating Next.js locale JSON files —{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">next-intl</code>,{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                react-i18next
              </code>
              , and{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">i18next</code>{" "}
              namespaces.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What Phrase Strings is built for
              </h2>
              <p className="text-muted-foreground mb-4">
                Phrase (formerly PhraseApp) is a translation management system built for engineering
                and localization teams running large-scale, continuous translation pipelines. Its
                flagship product, Phrase Strings, manages translation keys across web, mobile, and
                backend projects with repository sync, translation memory, machine translation
                orchestration, and reviewer workflows.
              </p>
              <p className="text-muted-foreground mb-4">
                Phrase natively supports JSON locale file formats — including the flat and nested
                JSON variants used by{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">next-intl</code>,{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">i18next</code>, and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  react-i18next
                </code>
                . It also documents &ldquo;Chrome Messages JSON&rdquo; as a supported format and
                integrates with GitHub, GitLab, Bitbucket, and Azure DevOps for continuous
                localization on every push.
              </p>
              <p className="text-muted-foreground">
                The question is whether that platform is the right fit for a developer who needs to
                translate a Next.js app&rsquo;s locale JSON files once or a few times per release
                cycle — without a full TMS subscription.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How to use Phrase for Next.js JSON translation: the actual steps
              </h2>
              <p className="text-muted-foreground mb-5">
                Here is the complete setup path for translating a Next.js locale JSON file with
                Phrase Strings as of early 2026:
              </p>
              <div className="space-y-3">
                <StepItem
                  number={1}
                  title="Create a Phrase account"
                  description="Register with an email address and verify it. Phrase does not offer a permanent free tier — commercial use requires a paid plan. A trial is available for a limited period."
                />
                <StepItem
                  number={2}
                  title="Create a project and set languages"
                  description="Name the project, set the source language (English), and add all target locales. Phrase uses its own locale code system — verify that output codes match your Next.js routing configuration (e.g. next-intl expects IETF BCP 47 tags like en-US, not en_US)."
                />
                <StepItem
                  number={3}
                  title="Choose the correct file format"
                  description='Select "Nested JSON" or "Simple JSON" depending on whether your locale files use nested keys (common in next-intl) or flat key-value pairs (common in i18next default namespace files). Choosing the wrong format causes import errors or flattened structure in the output.'
                />
                <StepItem
                  number={4}
                  title="Upload your source locale file"
                  description="Upload via the dashboard UI or configure a GitHub/GitLab integration to sync automatically on push. If you use multiple namespace files (e.g. common.json, auth.json), you upload each one as a separate file in the Phrase project."
                />
                <StepItem
                  number={5}
                  title="Configure a machine translation engine"
                  description="Phrase does not translate strings automatically after upload. You configure an MT provider — Google Translate, DeepL, Microsoft Translator, or Phrase's own MT engine — and trigger a pre-translation run manually."
                />
                <StepItem
                  number={6}
                  title="Run pre-translation and review in the editor"
                  description="Trigger MT for all target languages. Review translated strings in the Phrase editor — strings are staged as 'unverified' until manually approved. ICU message syntax is displayed but not validated automatically."
                />
                <StepItem
                  number={7}
                  title="Download and reassemble locale files"
                  description="Export per-language files or use the CLI. Verify that the downloaded JSON structure matches what your Next.js i18n library expects — nested keys, namespace file names, and locale subfolder layout must match your project's configuration."
                />
                <StepItem
                  number={8}
                  title="Subscribe to maintain access"
                  description="Phrase is billed per seat per month. After the trial, all team members who need access to the project must be on a paid plan to continue uploading, reviewing, or exporting translations."
                />
              </div>
              <Callout type="warning">
                Steps 1–5 must be completed before any string is translated. For a developer who
                needs locale files translated today, this is 45–90 minutes of setup before
                translation work begins — followed by a per-seat subscription decision.
              </Callout>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How LocalePack handles the same job
              </h2>
              <p className="text-muted-foreground mb-5">
                LocalePack accepts any JSON locale file — flat or nested — and preserves the
                structure, ICU placeholders, and plural keys in all translated output. There is no
                account to create, no format to configure, and no MT provider to wire up.
              </p>
              <div className="space-y-3">
                <StepItem
                  number={1}
                  title="Upload your locale JSON file"
                  description="Drag and drop or select your source file. Nested JSON structure is preserved automatically — keys are not flattened in the output."
                />
                <StepItem
                  number={2}
                  title="Choose target languages"
                  description="Select from 52 supported locales. Output files use IETF locale codes compatible with next-intl, react-i18next, and i18next routing configurations."
                />
                <StepItem
                  number={3}
                  title="Review the price and pay"
                  description="Pricing is shown before checkout based on your string count and language count. One-time payment — no subscription, no seat licensing, no recurring charge."
                />
                <StepItem
                  number={4}
                  title="Download the translated locale files"
                  description="The ZIP contains translated JSON files ready to drop into your locales/ directory. Placeholder syntax, nested key structure, and plural keys are preserved in every output file."
                />
              </div>
              <Callout type="info">
                No account required. A typical Next.js project with one locale file and 10 languages
                takes minutes from upload to download.
              </Callout>
            </section>

            {/* Section 4 — Next.js format specifics */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The Next.js locale JSON format and what tools must handle correctly
              </h2>
              <p className="text-muted-foreground mb-4">
                Next.js i18n libraries use JSON files with specific syntax that must be preserved
                exactly. The two most common patterns are{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">next-intl</code>{" "}
                ICU message syntax and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">i18next</code>{" "}
                double-brace syntax:
              </p>
              <CodeBlock>{`// next-intl — ICU message syntax
// messages/en.json
{
  "nav": {
    "home": "Home",
    "pricing": "Pricing"
  },
  "greeting": "Hello, {name}!",
  "items": "{count, plural, one {# item} other {# items}}",
  "upload": {
    "title": "Upload your file",
    "hint": "Supports JSON up to {maxSize}MB"
  }
}

// i18next — double-brace syntax
// locales/en/common.json
{
  "greeting": "Hello, {{name}}!",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-5">
                Any translation tool must preserve{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  &#123;name&#125;
                </code>{" "}
                and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  &#123;&#123;name&#125;&#125;
                </code>{" "}
                placeholder tokens exactly, keep ICU plural syntax intact, and not reorder or
                flatten nested keys.
              </p>
              <div className="space-y-4">
                <ComparisonBlock
                  tool="Phrase"
                  items={[
                    "Supports nested JSON and flat JSON — must select the correct format on upload.",
                    "ICU message syntax is recognized but validation depends on the plan and configuration.",
                    "Double-brace {{placeholders}} are treated as non-translatable by default in i18next format.",
                    "Plural keys (_one, _other) are preserved structurally but may require manual review to confirm correct translation.",
                    "Output structure matches the uploaded format — nested keys are not flattened if the correct format was selected.",
                    "Locale codes in exported files may require verification against your Next.js routing config.",
                  ]}
                />
                <ComparisonBlock
                  tool="LocalePack"
                  items={[
                    "Detects nested JSON structure automatically — no format selection required.",
                    "ICU message syntax ({name}, {count, plural, ...}) is preserved exactly in all translated files.",
                    "Double-brace {{placeholders}} are preserved in i18next-formatted files.",
                    "Plural key suffixes (_one, _other) are kept in place — only the string values are translated.",
                    "Nested key hierarchy is preserved unchanged in every output file.",
                    "Output uses IETF locale codes compatible with next-intl, react-i18next, and i18next.",
                  ]}
                />
              </div>
            </section>

            {/* Section 5 — Comparison table */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-5">Side-by-side comparison</h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold w-1/3">Feature</th>
                      <th className="text-left px-4 py-3 font-semibold w-1/3">Phrase Strings</th>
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
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.phrase}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {row.localepack}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                Pricing and features verified as of March 2026. Verify current pricing on phrase.com
                before purchasing.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Cost comparison</h2>
              <p className="text-muted-foreground mb-5">
                Phrase uses per-seat pricing, which changes the economics depending on team size and
                translation frequency.
              </p>
              <div className="space-y-4">
                <CostCard
                  tool="Phrase Strings"
                  scenario="One Next.js app, one locale file, 10 languages, one developer"
                  items={[
                    "No permanent free tier for commercial projects — time-limited trial only.",
                    "Starter plan (as of 2026): approximately $25–$30/seat/month billed monthly.",
                    "Annual minimum for a solo developer: ~$300–$360/year for access to translate.",
                    "MT costs may be billed separately depending on the provider configured.",
                    "No pay-per-job option — you pay per seat regardless of translation volume.",
                  ]}
                  highlight={false}
                />
                <CostCard
                  tool="LocalePack"
                  scenario="One Next.js app, one locale file, 10 languages, one developer"
                  items={[
                    "Flat one-time price shown before checkout — based on string count and language count.",
                    "No subscription, no seat licensing, no trial expiry.",
                    "Pay again only when you translate another batch of files.",
                    "No separate MT cost — translation is included in the job price.",
                  ]}
                  highlight
                />
              </div>
              <Callout type="info">
                For a solo developer shipping a Next.js app with occasional locale updates, per-job
                pricing is substantially cheaper than a per-seat monthly subscription — especially
                when translation happens a few times per year, not continuously.
              </Callout>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                When Phrase is the right tool
              </h2>
              <p className="text-muted-foreground mb-4">
                Phrase is genuinely the better choice in several real scenarios:
              </p>
              <div className="space-y-3">
                <ReasonRow
                  title="You ship continuous string updates across many locales"
                  description="If your Next.js app adds or changes strings every sprint and you maintain 10+ locales, Phrase's GitHub integration automatically syncs new keys on push and queues them for translation. The workflow automation justifies the subscription cost at this cadence."
                />
                <ReasonRow
                  title="You work with a dedicated localization team"
                  description="Phrase's core product is a professional translator workflow — assignment, review, approval, glossary enforcement, and translation memory. If localization quality requires human review at scale, a TMS is the right infrastructure."
                />
                <ReasonRow
                  title="You manage multiple products in one workspace"
                  description="If you have a Next.js web app, a mobile app, and a marketing site all sharing terminology, Phrase lets you manage all of them with shared translation memory and consistent glossary terms."
                />
                <ReasonRow
                  title="You need a full audit trail for translated content"
                  description="Phrase tracks who translated, reviewed, and approved every string. For compliance-heavy industries or large content teams, this visibility is a genuine requirement."
                />
                <ReasonRow
                  title="Your team already has a Phrase subscription"
                  description="Adding a Next.js locale project to an existing Phrase workspace may cost nothing extra if your plan already covers the string volume and seat count. Reusing existing infrastructure is worth considering."
                />
              </div>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                When LocalePack makes more sense
              </h2>
              <div className="space-y-3">
                <ReasonRow
                  title="You need translated locale files today, not after a 1-hour setup"
                  description="LocalePack has no onboarding — upload a JSON file, select languages, pay, download. Phrase requires account creation, project setup, format selection, MT provider configuration, and a pre-translation run before you see any translated strings."
                />
                <ReasonRow
                  title="You translate once per release, not continuously"
                  description="A per-seat subscription is a poor match for infrequent translation jobs. If you localize when shipping a major version — once or twice a year — paying per job costs significantly less than maintaining a $300+/year seat subscription for work done occasionally."
                />
                <ReasonRow
                  title="You are a solo developer or a small team"
                  description="Phrase is designed around multi-person workflows — translators, reviewers, managers. That depth adds friction and cost for a developer who wants to ship a Next.js app to more markets without managing a localization platform."
                />
                <ReasonRow
                  title="You want to see the price before committing"
                  description="LocalePack shows the exact cost before checkout based on your string count and language selection. Phrase requires subscribing to a plan before you can translate anything — you commit to a monthly seat cost before seeing the output quality."
                />
                <ReasonRow
                  title="You need translated files that work with next-intl out of the box"
                  description="LocalePack outputs JSON files with nested key structure and ICU syntax preserved, using IETF locale codes that match next-intl's routing expectations. Phrase exports require verifying locale code format and nested JSON structure before dropping files into your project."
                />
              </div>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Summary: which fits your situation
              </h2>
              <div className="space-y-3">
                <SummaryRow
                  situation="Solo or small team, Next.js app, translate 1–4× per year"
                  recommendation="LocalePack — no account, no seat subscription, pay per job."
                  highlight
                />
                <SummaryRow
                  situation="Team shipping continuous string updates across 10+ locales"
                  recommendation="Phrase — GitHub sync and translation memory pay off at this cadence."
                />
                <SummaryRow
                  situation="Requires human translator review and approval workflow"
                  recommendation="Phrase — built around professional translation team workflows."
                />
                <SummaryRow
                  situation="Multiple products sharing translation memory and glossary"
                  recommendation="Phrase — unified workspace is the right abstraction."
                />
                <SummaryRow
                  situation="Need translated next-intl JSON files in under 30 minutes with no setup"
                  recommendation="LocalePack — upload → pay → download ZIP."
                  highlight
                />
                <SummaryRow
                  situation="Want to see the exact price before committing"
                  recommendation="LocalePack — pricing shown before checkout, no seat plan required."
                  highlight
                />
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate Next.js locale files without a subscription
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Upload your{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">next-intl</code>,{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">i18next</code>, or{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  react-i18next
                </code>{" "}
                locale JSON, choose target languages, and download translated files with nested
                structure and placeholders preserved. No account required. One-time payment.
              </p>
              <Link
                href="/nextjs"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my Next.js locale files →
              </Link>
            </section>

            {/* Related guides */}
            <section>
              <h2 className="text-xl font-bold tracking-tight mb-4">Related guides</h2>
              <div className="grid gap-3">
                <RelatedLink
                  href="/guides/nextjs-i18n-next-intl-vs-react-i18next"
                  title="Next.js i18n: next-intl vs react-i18next vs i18next"
                  description="Practical comparison of the three leading Next.js i18n libraries — App Router support, file format, TypeScript safety, pluralization syntax, and when to pick each one."
                />
                <RelatedLink
                  href="/guides/localepack-vs-crowdin-messages-json"
                  title="LocalePack vs Crowdin for messages.json"
                  description="Crowdin is a full TMS with GitHub integration and subscription pricing. LocalePack is upload → pay once → download. Honest breakdown for browser extension developers."
                />
                <RelatedLink
                  href="/guides/localepack-vs-lokalise-chrome-extensions"
                  title="LocalePack vs Lokalise for Chrome Extensions"
                  description="Lokalise is a full TMS with OTA updates and per-seat subscription pricing. LocalePack is upload → pay once → download. See which fits your localization workflow."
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

function CostCard({
  tool,
  scenario,
  items,
  highlight,
}: {
  tool: string;
  scenario: string;
  items: string[];
  highlight: boolean;
}) {
  return (
    <div
      className={`border rounded-xl p-5 ${highlight ? "border-primary/40 bg-primary/5" : "border-border"}`}
    >
      <p className="text-sm font-semibold mb-1">{tool}</p>
      <p className="text-xs text-muted-foreground mb-4 italic">{scenario}</p>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-muted-foreground">
            <span className="shrink-0 mt-0.5">•</span>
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
    feature: "Account required",
    phrase: "Yes — email registration required",
    localepack: "No",
  },
  {
    feature: "Project setup",
    phrase: "Yes — project name, languages, file format, MT provider",
    localepack: "No — format and structure detected on upload",
  },
  {
    feature: "Pricing model",
    phrase: "Per-seat monthly/annual subscription",
    localepack: "One-time payment per job",
  },
  {
    feature: "Free tier",
    phrase: "Time-limited trial only for commercial projects",
    localepack: "No free tier — transparent pricing shown before checkout",
  },
  {
    feature: "Nested JSON support",
    phrase: "Yes — must select 'Nested JSON' format on upload",
    localepack: "Yes — detected automatically, structure preserved",
  },
  {
    feature: "ICU message syntax",
    phrase: "Recognized; validation depends on plan and configuration",
    localepack: "Preserved exactly in all output files",
  },
  {
    feature: "{{placeholder}} / {placeholder} preservation",
    phrase: "Preserved for i18next format when correctly configured",
    localepack: "Preserved exactly in all output files",
  },
  {
    feature: "_one / _other plural keys",
    phrase: "Preserved structurally; values translated",
    localepack: "Preserved structurally; only string values translated",
  },
  {
    feature: "Time to first translated file",
    phrase: "45–90 min (account + project + format + MT provider + pre-translation)",
    localepack: "Minutes (upload → select → pay → download)",
  },
  {
    feature: "Translation memory",
    phrase: "Yes — reuses previous translations across projects",
    localepack: "No — each job is independent",
  },
  {
    feature: "Human translator workflow",
    phrase: "Yes — assignment, review, approval, glossary, comments",
    localepack: "No — AI translation only",
  },
  {
    feature: "GitHub / repo integration",
    phrase: "Yes — automatic sync on push, PR workflows",
    localepack: "No — manual upload per job",
  },
  {
    feature: "Output locale codes",
    phrase: "Phrase locale codes — may require verification against Next.js routing config",
    localepack: "IETF BCP 47 codes compatible with next-intl and react-i18next",
  },
  {
    feature: "Languages supported",
    phrase: "500+ locales",
    localepack: "52 locales",
  },
];
