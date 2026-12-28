import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/localepack-vs-crowdin-messages-json" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "LocalePack vs Crowdin for messages.json – Which is right for your extension?",
    description:
      "Honest comparison of LocalePack and Crowdin for browser extension messages.json translation. Crowdin is a full TMS with ongoing subscription; LocalePack is upload → pay once → download. See which fits your workflow.",
    alternates,
    openGraph: {
      title: "LocalePack vs Crowdin for messages.json",
      description:
        "Crowdin is a full TMS requiring account setup, project config, and a monthly subscription. LocalePack is upload → pay once → download. Honest breakdown of when each is the right choice.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function LocalePackVsCrowdin({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "LocalePack vs Crowdin for messages.json – Which is right for your extension?",
    datePublished: "2026-03-25",
    dateModified: "2026-03-25",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "LocalePack vs Crowdin for messages.json",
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
            <span className="text-foreground">LocalePack vs Crowdin</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-25" className="text-sm text-muted-foreground block mb-4">
              March 25, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              LocalePack vs Crowdin for{" "}
              <code className="text-2xl md:text-3xl bg-muted px-2 py-0.5 rounded font-mono">
                messages.json
              </code>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Crowdin is a mature, enterprise-grade localization platform. LocalePack is a
              format-specific translation tool with no subscription. This guide compares both for
              the specific job of translating a browser extension&rsquo;s{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                messages.json
              </code>{" "}
              file into multiple locales.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">What Crowdin is built for</h2>
              <p className="text-muted-foreground mb-4">
                Crowdin is a translation management system (TMS) designed for software teams
                shipping continuous localization across multiple products. Its core value is a
                platform that connects source repositories, machine translation engines, human
                translators, and reviewers in a managed workflow.
              </p>
              <p className="text-muted-foreground mb-4">
                Crowdin natively supports the Chrome JSON format (
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                ) and understands{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                syntax. For teams with ongoing localization work, it is genuinely good software.
              </p>
              <p className="text-muted-foreground">
                The question is whether that platform is the right tool for a developer who needs to
                translate a single extension&rsquo;s{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                once or a few times a year.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How to use Crowdin for messages.json: the actual steps
              </h2>
              <p className="text-muted-foreground mb-5">
                Here is the complete setup path for translating a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                file with Crowdin as of early 2026:
              </p>
              <div className="space-y-3">
                <StepItem
                  number={1}
                  title="Create a Crowdin account"
                  description="Register with an email address and verify it. Crowdin's free plan is for open-source projects only — commercial extensions require a paid plan or a trial."
                />
                <StepItem
                  number={2}
                  title="Create a project and set languages"
                  description="Name the project, set the source language (English), and add all target languages. Crowdin uses its own language code system — some codes differ from Chrome's _locales codes."
                />
                <StepItem
                  number={3}
                  title='Set the file format to "Chrome JSON"'
                  description="When uploading, select the Chrome JSON file format so Crowdin correctly parses message/description/placeholders fields and protects $PLACEHOLDER$ tokens."
                />
                <StepItem
                  number={4}
                  title="Upload your source messages.json"
                  description="Upload the file via the dashboard UI or configure a GitHub/GitLab integration that syncs automatically on push."
                />
                <StepItem
                  number={5}
                  title="Configure a machine translation engine"
                  description="Crowdin does not translate strings automatically by default. You configure a pre-translation source: DeepL, Google Translate, Microsoft Translator, or similar. Each has its own API key setup."
                />
                <StepItem
                  number={6}
                  title="Run pre-translation and review"
                  description="Trigger pre-translation for all target languages. Review the output in Crowdin's editor — strings are untranslated until approved."
                />
                <StepItem
                  number={7}
                  title="Export and build the _locales ZIP"
                  description="Build the project to generate translated files. Crowdin exports files per-language; you assemble the _locales folder structure yourself, or use the ZIP export option."
                />
                <StepItem
                  number={8}
                  title="Map Crowdin locale codes to Chrome locale codes"
                  description="Crowdin's locale code for some languages differs from Chrome's _locales folder names (e.g. zh-CN vs zh_CN). You may need to rename folders before your extension will load them."
                />
              </div>
              <Callout type="warning">
                Steps 1–4 must be completed before you can translate a single string. For a
                developer who needs{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                translated today, this is 30–90 minutes of setup before any translation work begins.
              </Callout>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How LocalePack handles the same job
              </h2>
              <p className="text-muted-foreground mb-5">
                LocalePack is purpose-built for the{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                format. There is no account, no project, no MT engine to configure.
              </p>
              <div className="space-y-3">
                <StepItem
                  number={1}
                  title="Upload your messages.json"
                  description="Drag and drop or select your source file. The format is detected automatically — message, description, and placeholders fields are all recognized."
                />
                <StepItem
                  number={2}
                  title="Choose target languages"
                  description="Select from 52 supported locales. Locale codes are mapped to Chrome's _locales folder names automatically."
                />
                <StepItem
                  number={3}
                  title="Review the price and pay"
                  description="Pricing is shown before checkout based on string count and language count. One-time payment — no subscription, no recurring charge."
                />
                <StepItem
                  number={4}
                  title="Download the _locales ZIP"
                  description="The ZIP contains correctly named _locales/{lang}/messages.json files ready to drop into your extension. $PLACEHOLDER$ tokens are preserved exactly."
                />
              </div>
              <Callout type="info">
                No account required. The workflow takes minutes from upload to download for a
                typical extension with 50–200 keys.
              </Callout>
            </section>

            {/* Section 4 — Comparison table */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-5">Side-by-side comparison</h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold w-1/3">Feature</th>
                      <th className="text-left px-4 py-3 font-semibold w-1/3">Crowdin</th>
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
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.crowdin}</td>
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
                crowdin.com before purchasing.
              </p>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How each tool handles messages.json specifics
              </h2>
              <p className="text-muted-foreground mb-4">
                The{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                format has three fields per key:{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">message</code>,{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">description</code>,
                and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">placeholders</code>
                . Correct handling of{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                tokens is critical — a corrupted token causes the extension to render raw token text
                in the UI.
              </p>
              <CodeBlock>{`// Source: _locales/en/messages.json
{
  "welcomeUser": {
    "message": "Welcome back, $NAME$!",
    "description": "Greeting shown on extension open",
    "placeholders": {
      "name": {
        "content": "$1",
        "example": "Alice"
      }
    }
  },
  "itemCount": {
    "message": "$COUNT$ items saved",
    "placeholders": {
      "count": { "content": "$1" }
    }
  }
}`}</CodeBlock>
              <div className="space-y-4 mt-5">
                <ComparisonBlock
                  tool="Crowdin"
                  items={[
                    "Recognizes Chrome JSON format and parses message/description/placeholders fields correctly.",
                    "$PLACEHOLDER$ tokens are protected during MT — treated as non-translatable segments.",
                    "Requires manual pre-translation trigger after upload. Strings are staged as 'untranslated' until you run MT.",
                    "Export uses Crowdin locale codes — some differ from Chrome _locales names (zh-CN vs zh_CN). Folder renaming may be required.",
                    "description fields are shown to translators as context, not translated.",
                  ]}
                />
                <ComparisonBlock
                  tool="LocalePack"
                  items={[
                    "Detects messages.json format automatically on upload.",
                    "$PLACEHOLDER$ tokens are preserved exactly — content and example fields in placeholders objects are not modified.",
                    "description fields are used as translation context, not translated.",
                    "Output uses Chrome-compatible locale folder names (_locales/zh_CN/, not zh-CN/).",
                    "Full _locales folder structure is ready in the downloaded ZIP — no renaming or restructuring needed.",
                  ]}
                />
              </div>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Cost comparison</h2>
              <p className="text-muted-foreground mb-5">
                For a developer translating an extension once or twice a year, the cost model
                difference is significant.
              </p>
              <div className="space-y-4">
                <CostCard
                  tool="Crowdin"
                  scenario="One extension, 100 keys, 10 languages, one translation job"
                  items={[
                    "Free plan: open-source projects only. Commercial extensions require a paid plan.",
                    "Basic plan (as of 2026): approximately $50/month billed monthly.",
                    "Annual minimum for a one-time job: ~$50–$600/year depending on billing cycle.",
                    "MT costs billed separately if you use DeepL or Google Translate integration.",
                    "No pay-per-job option — you subscribe to a plan.",
                  ]}
                  highlight={false}
                />
                <CostCard
                  tool="LocalePack"
                  scenario="One extension, 100 keys, 10 languages, one translation job"
                  items={[
                    "Flat one-time price shown before checkout — based on string count and language count.",
                    "No subscription, no monthly minimum, no recurring charge.",
                    "Pay again only if you translate another job.",
                    "No separate MT cost — translation is included in the job price.",
                  ]}
                  highlight
                />
              </div>
              <Callout type="info">
                If you are translating once per quarter or less, a subscription TMS costs
                significantly more than per-job pricing — even before accounting for setup time.
              </Callout>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                When Crowdin is the right tool
              </h2>
              <p className="text-muted-foreground mb-4">
                Crowdin is genuinely the better choice in several real scenarios:
              </p>
              <div className="space-y-3">
                <ReasonRow
                  title="You ship continuous updates across many locales"
                  description="If your extension updates strings every sprint and you maintain 20+ locales, Crowdin's GitHub integration automatically detects new and changed strings and queues them. The workflow savings justify the subscription cost."
                />
                <ReasonRow
                  title="You work with human translators"
                  description="Crowdin's core product is a translator workflow — assignment, review, approval, glossary enforcement, and translation memory. If localization quality requires human review at scale, a TMS is the right infrastructure."
                />
                <ReasonRow
                  title="You manage multiple products on one platform"
                  description="If you have an extension, a web app, a mobile app, and a marketing site sharing glossary terms, Crowdin lets you manage all of them with shared translation memory and consistent terminology."
                />
                <ReasonRow
                  title="Your extension is open-source"
                  description="Crowdin offers a free plan for open-source projects, which includes the full feature set. If your extension is public on GitHub or GitLab, this is a compelling option."
                />
                <ReasonRow
                  title="Your team already uses Crowdin for other products"
                  description="Adding an extension to an existing Crowdin workspace costs nothing extra if you are already on a plan that covers your string volume."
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
                  title="You need translations today, not after a 1-hour setup"
                  description="LocalePack has no onboarding — upload a file, select languages, pay, download. The workflow is measured in minutes. Crowdin requires account creation, project setup, MT engine configuration, and a pre-translation run before you see a single translated string."
                />
                <ReasonRow
                  title="You translate once or a few times a year"
                  description="A subscription is a poor match for infrequent jobs. If you localize when you ship a major update — two or three times a year — paying per job is cheaper than maintaining a monthly plan for work you do occasionally."
                />
                <ReasonRow
                  title="You are a solo developer or small team without a localization workflow"
                  description="Crowdin is designed around teams, translation memory, and ongoing workflows. Its complexity is appropriate at scale; it adds friction for a developer who wants to ship one extension to more markets."
                />
                <ReasonRow
                  title="You need a ready _locales ZIP with correct folder names"
                  description="LocalePack outputs a ZIP with Chrome-compatible _locales/{lang}/messages.json paths. Crowdin exports per-language files that require assembly and folder name verification before they match the extension loader's expectations."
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
                  situation="Solo or small team, commercial extension, translate 1–4× per year"
                  recommendation="LocalePack — no account, no subscription, pay per job."
                  highlight
                />
                <SummaryRow
                  situation="Open-source extension with community contributors"
                  recommendation="Crowdin free tier — designed for this exact case."
                />
                <SummaryRow
                  situation="Team shipping weekly string updates across 15+ locales"
                  recommendation="Crowdin — GitHub sync and translation memory pay off at this cadence."
                />
                <SummaryRow
                  situation="Multiple products sharing translation memory and glossary"
                  recommendation="Crowdin — unified platform is the right abstraction."
                />
                <SummaryRow
                  situation="Need translated files in under 30 minutes with no setup"
                  recommendation="LocalePack — upload → pay → download ZIP."
                  highlight
                />
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate messages.json without a subscription
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Upload your source{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                , choose target languages, and download a ZIP with the correct{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  _locales/&#123;lang&#125;/messages.json
                </code>{" "}
                structure. Placeholder tokens preserved. No account required. One-time payment.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my messages.json →
              </Link>
            </section>

            {/* Related guides */}
            <section>
              <h2 className="text-xl font-bold tracking-tight mb-4">Related guides</h2>
              <div className="grid gap-3">
                <RelatedLink
                  href="/guides/browser-extension-i18n-without-tms"
                  title="Browser extension i18n without a TMS subscription"
                  description="Why Crowdin, Lokalise, and Phrase are overkill for most browser extension projects — and three real alternatives for indie developers."
                />
                <RelatedLink
                  href="/guides/messages-json-format-explained"
                  title="messages.json format explained (with placeholders)"
                  description="Complete reference for the WebExtension messages.json format: message, description, and placeholders fields, $PLACEHOLDER$ syntax, and $1 positional substitutions."
                />
                <RelatedLink
                  href="/guides/validate-messages-json"
                  title="Validate messages.json before shipping"
                  description="Ready-to-run scripts for JSON syntax, missing keys, malformed placeholder syntax, and manifest key mismatches."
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
    crowdin: "Yes — email registration + verification",
    localepack: "No",
  },
  {
    feature: "Project setup",
    crowdin: "Yes — project name, languages, file format, MT engine",
    localepack: "No — format detected on upload",
  },
  {
    feature: "Pricing model",
    crowdin: "Monthly/annual subscription (no pay-per-job option)",
    localepack: "One-time payment per job",
  },
  {
    feature: "Free tier",
    crowdin: "Open-source projects only",
    localepack: "No free tier — transparent pricing before checkout",
  },
  {
    feature: "Chrome JSON / messages.json support",
    crowdin: "Yes — native format",
    localepack: "Yes — purpose-built for this format",
  },
  {
    feature: "$PLACEHOLDER$ protection",
    crowdin: "Yes — tokens treated as non-translatable segments",
    localepack: "Yes — tokens preserved exactly in all output files",
  },
  {
    feature: "Output format",
    crowdin: "Per-language files; ZIP option; locale code mapping may differ",
    localepack: "_locales/{lang}/messages.json ZIP with Chrome-compatible folder names",
  },
  {
    feature: "Time to first translated file",
    crowdin: "30–90 min (account + project + MT setup + pre-translation run)",
    localepack: "Minutes (upload → select → pay → download)",
  },
  {
    feature: "Translation memory",
    crowdin: "Yes — reuses previous translations across jobs",
    localepack: "No — each job is independent",
  },
  {
    feature: "Human translator workflow",
    crowdin: "Yes — assignment, review, approval, glossary",
    localepack: "No — AI translation only",
  },
  {
    feature: "GitHub / repo integration",
    crowdin: "Yes — automatic sync on push",
    localepack: "No — manual upload per job",
  },
  {
    feature: "Languages supported",
    crowdin: "100+ locales",
    localepack: "52 locales",
  },
];
