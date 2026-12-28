import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/localepack-vs-lokalise-chrome-extensions" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "LocalePack vs Lokalise for Chrome Extensions – Which is right for your project?",
    description:
      "Honest comparison of LocalePack and Lokalise for Chrome extension messages.json translation. Lokalise is a full TMS with team workflows and a monthly subscription; LocalePack is upload → pay once → download. See which fits your workflow.",
    alternates,
    openGraph: {
      title: "LocalePack vs Lokalise for Chrome Extensions",
      description:
        "Lokalise is a full TMS requiring account setup, project config, and a monthly subscription. LocalePack is upload → pay once → download. Honest breakdown of when each is the right choice for Chrome extension localization.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function LocalePackVsLokalise({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "LocalePack vs Lokalise for Chrome Extensions – Which is right for your project?",
    datePublished: "2026-03-25",
    dateModified: "2026-03-25",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "LocalePack vs Lokalise for Chrome Extensions",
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
            <span className="text-foreground">LocalePack vs Lokalise</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-25" className="text-sm text-muted-foreground block mb-4">
              March 25, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              LocalePack vs Lokalise for Chrome Extensions
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Lokalise is a mature, team-focused localization platform. LocalePack is a
              format-specific translation tool with no subscription. This guide compares both for
              the specific job of translating a Chrome extension&rsquo;s{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                messages.json
              </code>{" "}
              into multiple locales.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">What Lokalise is built for</h2>
              <p className="text-muted-foreground mb-4">
                Lokalise is a translation management system (TMS) built for software teams running
                continuous localization pipelines. Its core strength is connecting source
                repositories, machine translation engines, professional translators, and QA
                reviewers in a single managed workflow — across web apps, mobile apps, and
                extensions simultaneously.
              </p>
              <p className="text-muted-foreground mb-4">
                Lokalise natively supports the Chrome JSON format (
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                ) and correctly parses{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                tokens. It also offers over-the-air (OTA) updates, translation memory, glossary
                enforcement, and tight GitHub/GitLab integration. For a team shipping a product
                across many locales on a continuous cadence, it is a genuinely capable platform.
              </p>
              <p className="text-muted-foreground">
                The question is whether that platform is the right fit for a developer who needs to
                translate a Chrome extension&rsquo;s{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                once or a few times a year.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How to use Lokalise for Chrome extension messages.json: the actual steps
              </h2>
              <p className="text-muted-foreground mb-5">
                Here is the complete setup path for translating a Chrome extension&rsquo;s{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                with Lokalise as of early 2026:
              </p>
              <div className="space-y-3">
                <StepItem
                  number={1}
                  title="Create a Lokalise account"
                  description="Register with an email or SSO provider and verify your account. Lokalise does not have a permanent free tier for commercial projects — you start with a free trial of the paid plan."
                />
                <StepItem
                  number={2}
                  title="Create a project and configure languages"
                  description="Set a project name, define the source language (English), and add all target locales. Lokalise uses its own locale code system — some codes differ from Chrome's _locales folder names."
                />
                <StepItem
                  number={3}
                  title="Upload your source messages.json"
                  description='Select "Chrome JSON" as the file format so Lokalise correctly identifies the message/description/placeholders structure and treats $PLACEHOLDER$ tokens as non-translatable segments. Upload via dashboard or configure a GitHub integration.'
                />
                <StepItem
                  number={4}
                  title="Configure a machine translation provider"
                  description="Lokalise does not automatically translate your strings after upload. You configure a machine translation integration — Google Translate, DeepL, OpenAI, or Lokalise AI — and trigger a pre-translation run manually."
                />
                <StepItem
                  number={5}
                  title="Run pre-translation and review in the editor"
                  description="Trigger MT for all target languages. Review translated strings in the Lokalise editor, where untranslated and auto-translated strings are staged separately. Approve or edit as needed."
                />
                <StepItem
                  number={6}
                  title="Download the translated files"
                  description="Export per-language files or use the ZIP download. Lokalise exports use its internal locale codes — verify that folder names match Chrome's expected _locales format (e.g. zh_CN vs zh-CN) before building your extension."
                />
                <StepItem
                  number={7}
                  title="Subscribe to maintain access"
                  description="Lokalise's feature set is behind an ongoing subscription. After the trial ends, you must choose a paid plan to continue accessing your project and translations."
                />
              </div>
              <Callout type="warning">
                Steps 1–4 must be completed before any string is translated. For a developer who
                needs{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                translated today, this is 30–60 minutes of setup before translation work begins —
                followed by an ongoing subscription decision.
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
                format. There is no account to create, no project to configure, and no MT provider
                to wire up.
              </p>
              <div className="space-y-3">
                <StepItem
                  number={1}
                  title="Upload your messages.json"
                  description="Drag and drop or select your source file. The Chrome JSON format is detected automatically — message, description, and placeholders fields are all recognized on upload."
                />
                <StepItem
                  number={2}
                  title="Choose target languages"
                  description="Select from 52 supported locales. Output folder names are mapped to Chrome's _locales format automatically — no manual locale code verification needed."
                />
                <StepItem
                  number={3}
                  title="Review the price and pay"
                  description="Pricing is shown before checkout based on your string count and language count. One-time payment — no subscription, no recurring charge, no trial expiry."
                />
                <StepItem
                  number={4}
                  title="Download the _locales ZIP"
                  description="The ZIP contains _locales/{lang}/messages.json files ready to drop into your extension. $PLACEHOLDER$ tokens are preserved exactly in every output file."
                />
              </div>
              <Callout type="info">
                No account required. A typical extension with 50–200 keys across 10 languages takes
                minutes from upload to download.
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
                      <th className="text-left px-4 py-3 font-semibold w-1/3">Lokalise</th>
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
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.lokalise}</td>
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
                lokalise.com before purchasing.
              </p>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How each tool handles messages.json specifics
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome&rsquo;s{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                has three fields per key:{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">message</code>,{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">description</code>,
                and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">placeholders</code>
                . Correct handling of{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                tokens is critical — a corrupted token causes the extension to render raw token text
                instead of the substituted value.
              </p>
              <CodeBlock>{`// _locales/en/messages.json
{
  "welcomeUser": {
    "message": "Welcome back, $NAME$!",
    "description": "Greeting shown when extension opens",
    "placeholders": {
      "name": {
        "content": "$1",
        "example": "Alice"
      }
    }
  },
  "filesSaved": {
    "message": "$COUNT$ files saved",
    "placeholders": {
      "count": { "content": "$1" }
    }
  }
}`}</CodeBlock>
              <div className="space-y-4 mt-5">
                <ComparisonBlock
                  tool="Lokalise"
                  items={[
                    "Supports Chrome JSON format — correctly parses message/description/placeholders structure.",
                    "$PLACEHOLDER$ tokens are treated as non-translatable segments during MT pre-translation.",
                    "description fields are surfaced to translators as context notes, not translated.",
                    "MT must be triggered manually after upload — strings are staged as 'unverified' until approved.",
                    "Export uses Lokalise locale codes. Some differ from Chrome _locales folder names (zh-CN vs zh_CN). Manual folder verification may be needed before your extension loads them.",
                  ]}
                />
                <ComparisonBlock
                  tool="LocalePack"
                  items={[
                    "Detects Chrome JSON format automatically on upload — no format selection required.",
                    "$PLACEHOLDER$ tokens are preserved exactly in all output files — content and example fields in placeholders objects are untouched.",
                    "description fields are used as translation context, not translated.",
                    "Output uses Chrome-compatible _locales folder names — zh_CN, not zh-CN.",
                    "Full _locales structure is ready in the downloaded ZIP — no post-processing or folder renaming needed.",
                  ]}
                />
              </div>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Cost comparison</h2>
              <p className="text-muted-foreground mb-5">
                For a developer translating an extension once or twice a year, the pricing model
                difference is significant.
              </p>
              <div className="space-y-4">
                <CostCard
                  tool="Lokalise"
                  scenario="One extension, 100 keys, 10 languages, one translation job"
                  items={[
                    "No permanent free tier for commercial projects — starts with a time-limited trial.",
                    "Essential plan (as of 2026): approximately $120/month billed monthly.",
                    "Annual minimum for a one-time job: ~$120–$1,400/year depending on plan and billing cycle.",
                    "MT costs may be billed additionally depending on the provider configured.",
                    "No pay-per-job option — you commit to a subscription plan.",
                  ]}
                  highlight={false}
                />
                <CostCard
                  tool="LocalePack"
                  scenario="One extension, 100 keys, 10 languages, one translation job"
                  items={[
                    "Flat one-time price shown before checkout — based on string count and language count.",
                    "No subscription, no monthly minimum, no trial expiry.",
                    "Pay again only when you translate another job.",
                    "No separate MT cost — translation is included in the job price.",
                  ]}
                  highlight
                />
              </div>
              <Callout type="info">
                If you localize once per quarter or less, a subscription TMS costs significantly
                more than per-job pricing — even before accounting for setup time.
              </Callout>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                When Lokalise is the right tool
              </h2>
              <p className="text-muted-foreground mb-4">
                Lokalise is genuinely the better choice in several real scenarios:
              </p>
              <div className="space-y-3">
                <ReasonRow
                  title="You ship continuous string updates across many locales"
                  description="If your extension updates strings every sprint and you maintain 15+ locales, Lokalise's GitHub integration automatically detects new and changed keys and queues them for translation. The workflow automation justifies the subscription cost at this cadence."
                />
                <ReasonRow
                  title="You work with professional or community translators"
                  description="Lokalise's core product is a translator collaboration platform — assignment, review workflows, glossary enforcement, translation memory, and comments. If localization quality requires human review at scale, a TMS provides the right infrastructure."
                />
                <ReasonRow
                  title="You need OTA (over-the-air) translation updates"
                  description="Lokalise supports pushing translation updates to your app without a new release, using its OTA SDK. This is a genuine differentiator for teams who need to fix copy without going through the Chrome Web Store review process."
                />
                <ReasonRow
                  title="You manage multiple products in one workspace"
                  description="If you have an extension, a web app, and a mobile app sharing terminology, Lokalise lets you manage all of them with shared translation memory and consistent glossary terms across one account."
                />
                <ReasonRow
                  title="Your team already has a Lokalise subscription"
                  description="Adding an extension project to an existing Lokalise workspace may cost nothing extra if your current plan covers the string volume. Reusing existing infrastructure is always worth considering."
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
                  title="You need translations today, not after a 45-minute setup"
                  description="LocalePack has no onboarding — upload a file, select languages, pay, download. The workflow is measured in minutes. Lokalise requires account creation, project configuration, MT provider setup, and a pre-translation run before you see any translated strings."
                />
                <ReasonRow
                  title="You translate once or a few times a year"
                  description="A subscription is a poor match for infrequent localization jobs. If you localize when shipping a major version — two or three times a year — paying per job is significantly cheaper than maintaining a $120+/month plan for work you do occasionally."
                />
                <ReasonRow
                  title="You are a solo developer or small team without a localization workflow"
                  description="Lokalise is built around multi-person translation workflows — translators, reviewers, managers. That depth adds friction for a developer who just wants to ship one extension to more markets without managing a platform."
                />
                <ReasonRow
                  title="You need a ready _locales ZIP with Chrome-compatible folder names"
                  description="LocalePack outputs a ZIP with correct _locales/{lang}/messages.json paths using Chrome's locale code naming. Lokalise exports may use different locale codes that require folder renaming before Chrome will load them correctly."
                />
                <ReasonRow
                  title="You want to see the price before committing"
                  description="LocalePack shows the exact cost before checkout based on your string count and language selection. Lokalise requires subscribing to a plan before you can translate anything — you commit to a monthly cost before seeing the output quality."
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
                  situation="Team shipping weekly or bi-weekly string updates across 10+ locales"
                  recommendation="Lokalise — GitHub sync and translation memory pay off at this cadence."
                />
                <SummaryRow
                  situation="Extension that needs OTA translation updates without new releases"
                  recommendation="Lokalise — the OTA SDK is a unique feature not available elsewhere."
                />
                <SummaryRow
                  situation="Multiple products sharing glossary and translation memory"
                  recommendation="Lokalise — unified workspace is the right abstraction."
                />
                <SummaryRow
                  situation="Need translated _locales ZIP in under 30 minutes with no setup"
                  recommendation="LocalePack — upload → pay → download ZIP."
                  highlight
                />
                <SummaryRow
                  situation="Want to see the exact price before committing"
                  recommendation="LocalePack — pricing shown before checkout, no plan required."
                  highlight
                />
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate Chrome extension strings without a subscription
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
                  href="/guides/localepack-vs-crowdin-messages-json"
                  title="LocalePack vs Crowdin for messages.json"
                  description="Crowdin is a full TMS with GitHub integration and subscription pricing. LocalePack is upload → pay once → download. Honest breakdown for browser extension developers."
                />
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
    lokalise: "Yes — email registration or SSO",
    localepack: "No",
  },
  {
    feature: "Project setup",
    lokalise: "Yes — project name, languages, file format, MT provider",
    localepack: "No — format detected on upload",
  },
  {
    feature: "Pricing model",
    lokalise: "Monthly/annual subscription (no pay-per-job option)",
    localepack: "One-time payment per job",
  },
  {
    feature: "Free tier",
    lokalise: "Time-limited trial only for commercial projects",
    localepack: "No free tier — transparent pricing shown before checkout",
  },
  {
    feature: "Chrome JSON / messages.json support",
    lokalise: "Yes — native format with placeholder protection",
    localepack: "Yes — purpose-built for this format",
  },
  {
    feature: "$PLACEHOLDER$ protection",
    lokalise: "Yes — tokens treated as non-translatable segments",
    localepack: "Yes — tokens preserved exactly in all output files",
  },
  {
    feature: "Output format",
    lokalise: "Per-language files; locale codes may differ from Chrome _locales names",
    localepack: "_locales/{lang}/messages.json ZIP with Chrome-compatible folder names",
  },
  {
    feature: "Time to first translated file",
    lokalise: "30–60 min (account + project + MT provider + pre-translation run)",
    localepack: "Minutes (upload → select → pay → download)",
  },
  {
    feature: "OTA updates (push translations without a new release)",
    lokalise: "Yes — via Lokalise OTA SDK",
    localepack: "No",
  },
  {
    feature: "Translation memory",
    lokalise: "Yes — reuses previous translations across jobs",
    localepack: "No — each job is independent",
  },
  {
    feature: "Human translator workflow",
    lokalise: "Yes — assignment, review, approval, glossary, comments",
    localepack: "No — AI translation only",
  },
  {
    feature: "GitHub / repo integration",
    lokalise: "Yes — automatic sync on push or PR",
    localepack: "No — manual upload per job",
  },
  {
    feature: "Languages supported",
    lokalise: "3000+ locales",
    localepack: "52 locales",
  },
];
