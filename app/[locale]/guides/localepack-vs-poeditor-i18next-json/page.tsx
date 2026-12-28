import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/localepack-vs-poeditor-i18next-json" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "LocalePack vs POEditor for i18next JSON – Which fits your project?",
    description:
      "Honest comparison of LocalePack and POEditor for i18next JSON translation. POEditor is a collaborative TMS with subscription pricing; LocalePack is upload → pay once → download. See which fits your workflow.",
    alternates,
    openGraph: {
      title: "LocalePack vs POEditor for i18next JSON",
      description:
        "POEditor is a collaborative TMS with subscription pricing. LocalePack is upload → pay once → download. Honest breakdown for developers translating i18next namespace JSON files.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function LocalePackVsPOEditor({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "LocalePack vs POEditor for i18next JSON – Which fits your project?",
    datePublished: "2026-03-25",
    dateModified: "2026-03-25",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "LocalePack vs POEditor for i18next JSON",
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
            <span className="text-foreground">LocalePack vs POEditor</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-25" className="text-sm text-muted-foreground block mb-4">
              March 25, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              LocalePack vs POEditor for i18next JSON
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              POEditor is a developer-friendly translation management platform. LocalePack is a
              format-specific translation tool with no subscription. This guide compares both for
              the specific job of translating{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">i18next</code>{" "}
              namespace JSON files — the{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                locales/&#123;lang&#125;/common.json
              </code>{" "}
              pattern used by React, Next.js, and Node apps.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">What POEditor is built for</h2>
              <p className="text-muted-foreground mb-4">
                POEditor is a web-based translation management platform positioned between
                lightweight spreadsheet tools and enterprise TMS platforms. It targets development
                teams who want collaborative translation workflows — contributors, proofreaders, and
                admins — without the complexity and cost of Phrase or Lokalise.
              </p>
              <p className="text-muted-foreground mb-4">
                POEditor natively supports the i18next JSON format, correctly handling{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  &#123;&#123;variable&#125;&#125;
                </code>{" "}
                double-brace placeholders and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_one</code> /{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_other</code>{" "}
                plural key suffixes as distinct translation units. It also integrates with GitHub,
                GitLab, and Bitbucket for automated file sync.
              </p>
              <p className="text-muted-foreground">
                POEditor is notably more affordable than Phrase or Lokalise. Its pricing scales by
                string count rather than seat count — but it still requires a subscription, project
                setup, and platform account before any string can be translated.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How to use POEditor for i18next JSON: the actual steps
              </h2>
              <p className="text-muted-foreground mb-5">
                Here is the complete setup path for translating an i18next namespace JSON file with
                POEditor as of early 2026:
              </p>
              <div className="space-y-3">
                <StepItem
                  number={1}
                  title="Create a POEditor account"
                  description="Register with an email address and verify it. POEditor offers a limited free tier (up to 1,000 strings) and paid plans that scale by string count. Commercial projects with large locale files will need a paid plan."
                />
                <StepItem
                  number={2}
                  title="Create a project and add languages"
                  description="Name the project, set the source language, and add target languages. POEditor uses standard language codes, but verify that output codes match your i18next locales folder naming (e.g. en-US vs en_US vs en)."
                />
                <StepItem
                  number={3}
                  title='Select "Key-Value JSON" or "i18next JSON" as the file format'
                  description='POEditor supports both flat key-value JSON and an i18next-specific format that handles plural suffixes. Selecting "i18next JSON" ensures _one/_other keys are imported as plural variants rather than separate flat keys.'
                />
                <StepItem
                  number={4}
                  title="Import your source namespace file"
                  description="Upload your source locale file (e.g. locales/en/common.json). If you use multiple namespaces, each file must be imported separately and managed as distinct term sets within the project."
                />
                <StepItem
                  number={5}
                  title="Configure automatic translation"
                  description="POEditor does not translate strings on import. You can trigger machine translation manually using Google Translate, Microsoft Translator, or DeepL from within the project editor. Each language must be triggered separately."
                />
                <StepItem
                  number={6}
                  title="Review and export"
                  description="Review translated strings in the POEditor editor. Export per-language JSON files, or configure a GitHub integration to push translated files automatically. Verify that exported files have the correct namespace file name and folder structure for your i18next configuration."
                />
              </div>
              <Callout type="warning">
                Steps 1–5 must be completed before any string is translated. For a developer who
                needs i18next JSON files translated today, this is 20–45 minutes of setup before
                translation work begins — plus an ongoing subscription above the free tier string
                limit.
              </Callout>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How LocalePack handles the same job
              </h2>
              <p className="text-muted-foreground mb-5">
                LocalePack accepts i18next namespace JSON files and preserves{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  &#123;&#123;variable&#125;&#125;
                </code>{" "}
                placeholders and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_one</code> /{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_other</code>{" "}
                plural keys in every output file. No account, no format selection, no MT provider to
                configure.
              </p>
              <div className="space-y-3">
                <StepItem
                  number={1}
                  title="Upload your i18next namespace JSON"
                  description="Drag and drop or select your source locale file (e.g. locales/en/common.json). Flat and nested JSON structures are both supported and preserved in output."
                />
                <StepItem
                  number={2}
                  title="Choose target languages"
                  description="Select from 52 supported locales. Output uses locale codes compatible with the i18next locales folder convention."
                />
                <StepItem
                  number={3}
                  title="Review the price and pay"
                  description="Pricing is shown before checkout based on string count and language count. One-time payment — no subscription, no string-count tier, no recurring charge."
                />
                <StepItem
                  number={4}
                  title="Download the translated locale files"
                  description="The ZIP contains translated JSON files ready to drop into your locales/ directory. {{placeholders}} and _one/_other plural keys are preserved exactly in every output file."
                />
              </div>
              <Callout type="info">
                No account required. A typical i18next project with one namespace file and 10
                languages takes minutes from upload to download.
              </Callout>
            </section>

            {/* Section 4 — i18next format specifics */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What must be preserved in i18next JSON translation
              </h2>
              <p className="text-muted-foreground mb-4">
                i18next has specific syntax that breaks silently if a translation tool does not
                handle it correctly. The three critical things to preserve are double-brace
                placeholders, plural key suffixes, and nested key structure.
              </p>
              <CodeBlock>{`// locales/en/common.json
{
  "greeting": "Hello, {{name}}!",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items",
  "nav": {
    "home": "Home",
    "settings": "Settings"
  },
  "upload": {
    "hint": "Max file size: {{maxSize}}MB",
    "error": "Upload failed. Try again."
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-5">
                If{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  &#123;&#123;name&#125;&#125;
                </code>{" "}
                is translated or corrupted, i18next renders the raw token string. If{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_one</code> and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_other</code>{" "}
                suffixes are removed or merged, pluralization breaks silently.
              </p>
              <div className="space-y-4">
                <ComparisonBlock
                  tool="POEditor"
                  items={[
                    "Supports i18next JSON format — imports _one/_other as plural variants, not separate flat keys.",
                    "{{variable}} placeholders are recognized as non-translatable tokens in i18next mode.",
                    "Nested key structure is preserved when using the correct JSON format setting.",
                    "MT must be triggered manually per language after import — no automatic translation on upload.",
                    "Export locale codes should be verified against your i18next configuration before dropping into your project.",
                  ]}
                />
                <ComparisonBlock
                  tool="LocalePack"
                  items={[
                    "Detects i18next JSON format automatically — no format selection required.",
                    "{{variable}} double-brace placeholders preserved exactly in all translated output.",
                    "_one/_other plural key suffixes are kept structurally — only the string values are translated.",
                    "Nested key hierarchy preserved unchanged in all output files.",
                    "Output uses locale codes compatible with the standard i18next locales/ folder layout.",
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
                      <th className="text-left px-4 py-3 font-semibold w-1/3">POEditor</th>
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
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.poeditor}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {row.localepack}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                Pricing and features verified as of March 2026. Verify current pricing on
                poeditor.com before purchasing.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Cost comparison</h2>
              <p className="text-muted-foreground mb-5">
                POEditor is one of the more affordable TMS platforms, with pricing based on string
                count rather than seat count. That said, it still requires a subscription once your
                project exceeds the free tier limit.
              </p>
              <div className="space-y-4">
                <CostCard
                  tool="POEditor"
                  scenario="One i18next project, 500 strings, 10 languages"
                  items={[
                    "Free tier: up to 1,000 strings across all projects (limited MT credits).",
                    "Indie plan (as of 2026): approximately $15–$20/month for up to 5,000 strings.",
                    "Annual minimum: ~$180–$240/year for a project above the free tier.",
                    "MT credits are limited on lower plans — large translation runs may exhaust them.",
                    "No pay-per-job option — string count determines the plan tier.",
                  ]}
                  highlight={false}
                />
                <CostCard
                  tool="LocalePack"
                  scenario="One i18next project, 500 strings, 10 languages"
                  items={[
                    "Flat one-time price shown before checkout — based on string count and language count.",
                    "No subscription, no string-count tier, no MT credit limits.",
                    "Pay again only when you translate another batch.",
                    "Translation is included in the job price — no separate MT cost.",
                  ]}
                  highlight
                />
              </div>
              <Callout type="info">
                POEditor&rsquo;s free tier is genuinely useful for small projects or open-source
                work. For a commercial project that translates infrequently, a per-job payment is
                cheaper — even if your string count is well above 1,000.
              </Callout>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                When POEditor is the right tool
              </h2>
              <p className="text-muted-foreground mb-4">
                POEditor is genuinely the better choice in several real scenarios:
              </p>
              <div className="space-y-3">
                <ReasonRow
                  title="You want community contributors to translate your project"
                  description="POEditor has a contributor role that lets outside translators work on your project without needing a full team seat. For open-source or community-driven projects, this is a strong fit — especially on the free tier."
                />
                <ReasonRow
                  title="You ship continuous string updates and want GitHub sync"
                  description="POEditor's GitHub integration automatically pushes new keys to translators when you merge changes to the source locale file. For apps that add strings frequently, this removes the need to manually re-upload locale files."
                />
                <ReasonRow
                  title="You need translation memory across projects"
                  description="POEditor maintains a translation memory that reuses previously approved strings across jobs. If you have repeated phrases across multiple namespace files, this reduces translation cost over time."
                />
                <ReasonRow
                  title="Your project is within the free tier string limit"
                  description="POEditor's free tier covers up to 1,000 strings. For small projects or early-stage apps with limited copy, this is a cost-free option that still provides a full collaborative translation workflow."
                />
                <ReasonRow
                  title="You need proofreader and admin roles"
                  description="POEditor supports contributor, proofreader, and admin roles. If your localization process requires a review step — a native speaker checking MT output before release — POEditor provides that structure at a lower cost than Phrase or Lokalise."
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
                  title="You need translated files today without any setup"
                  description="LocalePack has no onboarding — upload a JSON file, select languages, pay, download. POEditor requires account creation, project setup, format selection, and a manual MT trigger before any string is translated."
                />
                <ReasonRow
                  title="Your project has more than 1,000 strings and you translate infrequently"
                  description="Once you exceed POEditor's free tier, you're on a monthly subscription. If you translate once or twice a year, paying per job is cheaper than maintaining $180+/year in subscription costs for work done occasionally."
                />
                <ReasonRow
                  title="You are a solo developer without a community to contribute translations"
                  description="POEditor's collaborative features — contributor roles, proofreader assignments, comment threads — add no value if you're the only person working on the project. That infrastructure is overhead without a team."
                />
                <ReasonRow
                  title="You want {{placeholder}} preservation guaranteed, not configured"
                  description="POEditor correctly handles i18next placeholders when the format is set correctly. LocalePack preserves them by default on every upload, with no format selection or configuration step required."
                />
                <ReasonRow
                  title="You want to see the price before creating an account"
                  description="LocalePack shows the exact cost for your string count and language selection before checkout — no account required to get a price. POEditor requires account creation before you can see pricing for your specific project."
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
                  situation="Open-source project with community contributors, under 1,000 strings"
                  recommendation="POEditor free tier — designed for exactly this case."
                />
                <SummaryRow
                  situation="Solo developer, commercial project, translate 1–4× per year"
                  recommendation="LocalePack — no account, no subscription, pay per job."
                  highlight
                />
                <SummaryRow
                  situation="Team shipping continuous updates with native-speaker review"
                  recommendation="POEditor — contributor roles and GitHub sync justify the subscription."
                />
                <SummaryRow
                  situation="Over 1,000 strings, infrequent translation (a few times per year)"
                  recommendation="LocalePack — per-job pricing is cheaper than a monthly subscription at this cadence."
                  highlight
                />
                <SummaryRow
                  situation="Need translated i18next JSON files in under 30 minutes with no setup"
                  recommendation="LocalePack — upload → pay → download ZIP."
                  highlight
                />
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate i18next JSON without a subscription
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Upload your{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  locales/en/common.json
                </code>{" "}
                (or any i18next namespace file), choose target languages, and download translated
                files with{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  &#123;&#123;placeholders&#125;&#125;
                </code>{" "}
                and plural keys preserved. No account required. One-time payment.
              </p>
              <Link
                href="/i18next"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my i18next JSON →
              </Link>
            </section>

            {/* Related guides */}
            <section>
              <h2 className="text-xl font-bold tracking-tight mb-4">Related guides</h2>
              <div className="grid gap-3">
                <RelatedLink
                  href="/guides/i18next-json-format-namespaces-plurals"
                  title="i18next JSON format: namespaces, {{placeholders}}, and _one/_other plurals"
                  description="A complete reference for the i18next JSON locale format — namespace files, double-brace placeholder syntax, _one/_other plural keys, nested objects, and how to structure your locales/ folder."
                />
                <RelatedLink
                  href="/guides/localepack-vs-phrase-nextjs-json"
                  title="LocalePack vs Phrase for Next.js JSON Translation"
                  description="Phrase is a full TMS with per-seat subscription pricing. LocalePack is upload → pay once → download. Honest breakdown for Next.js developers translating locale JSON files."
                />
                <RelatedLink
                  href="/guides/localepack-vs-crowdin-messages-json"
                  title="LocalePack vs Crowdin for messages.json"
                  description="Crowdin is a full TMS with GitHub integration and subscription pricing. LocalePack is upload → pay once → download. Honest breakdown for browser extension developers."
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
    poeditor: "Yes — email registration required",
    localepack: "No",
  },
  {
    feature: "Project setup",
    poeditor: "Yes — project name, languages, file format",
    localepack: "No — format detected on upload",
  },
  {
    feature: "Pricing model",
    poeditor: "Subscription by string count (free tier up to 1,000 strings)",
    localepack: "One-time payment per job",
  },
  {
    feature: "Free tier",
    poeditor: "Yes — up to 1,000 strings (limited MT credits)",
    localepack: "No free tier — transparent pricing shown before checkout",
  },
  {
    feature: "i18next JSON support",
    poeditor: "Yes — dedicated i18next format handles plural suffixes",
    localepack: "Yes — detected automatically, placeholders and plurals preserved",
  },
  {
    feature: "{{placeholder}} preservation",
    poeditor: "Yes — protected in i18next mode",
    localepack: "Yes — preserved exactly in all output files",
  },
  {
    feature: "_one / _other plural keys",
    poeditor: "Imported as separate plural variants; preserved on export",
    localepack: "Preserved structurally; only string values are translated",
  },
  {
    feature: "Nested JSON structure",
    poeditor: "Preserved when using the correct JSON format setting",
    localepack: "Preserved automatically — no format selection required",
  },
  {
    feature: "Time to first translated file",
    poeditor: "20–45 min (account + project + format + manual MT trigger)",
    localepack: "Minutes (upload → select → pay → download)",
  },
  {
    feature: "Contributor / community translator roles",
    poeditor: "Yes — contributor, proofreader, admin roles",
    localepack: "No — single-user job flow",
  },
  {
    feature: "Translation memory",
    poeditor: "Yes — reuses approved translations across jobs",
    localepack: "No — each job is independent",
  },
  {
    feature: "GitHub / repo integration",
    poeditor: "Yes — automatic sync on push",
    localepack: "No — manual upload per job",
  },
  {
    feature: "Languages supported",
    poeditor: "100+ locales",
    localepack: "52 locales",
  },
];
