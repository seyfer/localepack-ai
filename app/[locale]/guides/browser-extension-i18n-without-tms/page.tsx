import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/browser-extension-i18n-without-tms" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "Browser extension i18n without a TMS subscription",
    description:
      "Why translation management systems like Crowdin, Lokalise, and Phrase are overkill for most browser extension projects — and how to translate messages.json files without signing up for anything.",
    alternates,
    openGraph: {
      title: "Browser extension i18n without a TMS subscription",
      description:
        "Why Crowdin, Lokalise, and Phrase are overkill for most browser extension projects — and how to localize messages.json files without a TMS.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function ExtensionI18nWithoutTms({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "Browser extension i18n without a TMS subscription",
    datePublished: "2026-03-08",
    dateModified: "2026-03-08",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "Browser extension i18n without a TMS subscription",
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
            <span className="text-foreground">Extension i18n without a TMS</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-08" className="text-sm text-muted-foreground block mb-4">
              March 8, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Browser extension i18n without a TMS subscription
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Translation management systems — Crowdin, Lokalise, Phrase, Localazy — are built for
              software teams shipping dozens of locales across multiple products on a continuous
              release cycle. If you are an indie developer or small team with a browser extension
              and a single{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                messages.json
              </code>{" "}
              file, a TMS subscription is almost certainly overkill. Here is why — and what to do
              instead.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What a TMS actually requires you to do
              </h2>
              <p className="text-muted-foreground mb-4">
                Every major TMS follows the same onboarding flow. Before you can translate a single
                string, you must:
              </p>
              <div className="space-y-3 mb-6">
                <StepItem
                  number={1}
                  title="Create an account and verify your email"
                  description="All TMS platforms require account registration. Some also require a work email or company domain."
                />
                <StepItem
                  number={2}
                  title="Create a project and configure it"
                  description="Set a source language, add target languages, choose a file format (Chrome JSON, WebExtension JSON, etc.), and configure branch or version settings."
                />
                <StepItem
                  number={3}
                  title="Integrate your repository or upload files manually"
                  description="Most TMS platforms push you toward a GitHub or GitLab integration that syncs locale files automatically. Setting this up requires a bot token, a YAML config file, and typically a CI step."
                />
                <StepItem
                  number={4}
                  title="Invite collaborators or configure machine translation"
                  description="Without human translators, you configure an MT engine — DeepL, Google Translate, or similar — through another integration step."
                />
                <StepItem
                  number={5}
                  title="Start a subscription"
                  description="Free tiers on Crowdin, Lokalise, and Phrase cover only a limited number of strings or source words before they require a paid plan."
                />
              </div>
              <p className="text-muted-foreground">
                For a team shipping a complex SaaS product with continuous deployments and multiple
                translators, this overhead is justified. For a developer with a 60-key{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                who wants to add 10 languages before a Chrome Web Store update, it is a multi-hour
                setup with a monthly recurring cost.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">What TMS platforms cost</h2>
              <p className="text-muted-foreground mb-5">
                Published pricing as of early 2026. All plans require a monthly or annual
                subscription — there is no pay-per-translation option on any major TMS.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Platform</th>
                      <th className="text-left px-4 py-3 font-semibold">Free tier</th>
                      <th className="text-left px-4 py-3 font-semibold">Paid entry point</th>
                      <th className="text-left px-4 py-3 font-semibold">Setup required</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TMS_ROWS.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs font-semibold text-foreground">
                          {row.platform}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.free}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.paid}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.setup}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                Verify current pricing on each platform before purchasing.
              </p>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What the extension i18n format actually looks like
              </h2>
              <p className="text-muted-foreground mb-4">
                The WebExtension i18n API reads from{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  _locales/&#123;locale&#125;/messages.json
                </code>
                . Each key maps to a message object with a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">message</code>{" "}
                field, an optional{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">description</code>,
                and optional{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">placeholders</code>
                :
              </p>
              <CodeBlock>{`// _locales/en/messages.json
{
  "appName": {
    "message": "Tab Manager Pro",
    "description": "The extension name shown in the browser"
  },
  "welcomeMessage": {
    "message": "Welcome, $USER$",
    "description": "Greeting shown on first open",
    "placeholders": {
      "user": {
        "content": "$1",
        "example": "Alice"
      }
    }
  },
  "tabCount": {
    "message": "$COUNT$ tabs open",
    "placeholders": {
      "count": { "content": "$1" }
    }
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                A translated file keeps the same structure. Key names and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                tokens must not change — only the{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">message</code>{" "}
                value changes:
              </p>
              <CodeBlock>{`// _locales/de/messages.json
{
  "appName": {
    "message": "Tab Manager Pro",
    "description": "The extension name shown in the browser"
  },
  "welcomeMessage": {
    "message": "Willkommen, $USER$",
    "description": "Greeting shown on first open",
    "placeholders": {
      "user": {
        "content": "$1",
        "example": "Alice"
      }
    }
  },
  "tabCount": {
    "message": "$COUNT$ Tabs geöffnet",
    "placeholders": {
      "count": { "content": "$1" }
    }
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                This is a straightforward JSON-to-JSON transformation. The structure stays the same;
                only the string values inside{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">message</code>{" "}
                fields change, with{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                tokens preserved exactly. A TMS is not required for this transformation.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The three real options for indie extension developers
              </h2>
              <div className="space-y-5">
                <OptionCard
                  label="Option A"
                  title="Machine translate manually with the DeepL or Google Translate API"
                  pros={[
                    "No subscription within the free tier (DeepL: 500k chars/month, Google: 500k chars/month)",
                    "Scriptable — write a one-time Node.js script and run it locally",
                    "Full control over output",
                  ]}
                  cons={[
                    "You write and maintain the script yourself",
                    "Placeholder tokens ($USER$, $COUNT$) must be handled carefully — naive translation corrupts them",
                    "No structured output — you assemble the _locales ZIP yourself",
                  ]}
                />
                <OptionCard
                  label="Option B"
                  title="Use a free-tier TMS and stay within the string limit"
                  pros={[
                    "Localazy: up to 1,000 source keys free",
                    "GUI for reviewing translations before download",
                  ]}
                  cons={[
                    "Account creation and project setup required",
                    "Free tier limits are per-project and per-account",
                    "Crowdin and Lokalise free tiers are for open-source projects only",
                    "Platform lock-in — your locale files live in their system",
                  ]}
                />
                <OptionCard
                  label="Option C"
                  title="Upload → pay once → download a ready _locales ZIP"
                  pros={[
                    "No account, no project setup, no subscription",
                    "Upload your messages.json, select target languages, pay a flat fee",
                    "Download a ZIP with the correct _locales/{lang}/messages.json structure",
                    "Placeholder tokens ($PLACEHOLDER$) are preserved automatically",
                    "Output passes validation and is ready to drop into your extension",
                  ]}
                  cons={[
                    "Pay per translation job — not ideal for teams with continuous daily updates",
                    "No translation memory or glossary (suitable for one-shot or infrequent jobs)",
                  ]}
                />
              </div>
              <Callout type="info">
                Option C is what LocalePack provides — specifically designed for the upload-once,
                pay-once, done workflow that most browser extension developers actually need.
              </Callout>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                When a TMS is the right choice
              </h2>
              <p className="text-muted-foreground mb-4">
                TMS platforms exist for good reasons. They are the right tool when:
              </p>
              <div className="space-y-3">
                <ReasonRow
                  title="You have human translators"
                  description="TMS platforms are built around translator workflows — assignment, review, approval, and glossary enforcement. If your localization involves human translators rather than MT, a TMS gives them the right interface."
                />
                <ReasonRow
                  title="You ship continuous updates across many languages"
                  description="If your extension updates strings every week and you maintain 20+ locales, TMS integration pays off. The GitHub sync workflow detects new strings and queues them automatically."
                />
                <ReasonRow
                  title="You have a translation memory requirement"
                  description="TMS platforms remember previous translations and reuse them automatically. For large catalogs where the same phrasing appears in multiple places, this saves cost and ensures consistency."
                />
                <ReasonRow
                  title="You manage multiple products on the same platform"
                  description="If you have a Chrome extension, a Firefox add-on, a web app, and a mobile app sharing overlapping strings, a TMS lets you manage all of them with shared glossaries."
                />
              </div>
              <p className="text-muted-foreground mt-5">
                If none of these apply — if you are a solo developer shipping an extension update
                and need 10 locale files this week — a TMS subscription is not the right tool.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The DIY approach: translate messages.json with the DeepL API
              </h2>
              <p className="text-muted-foreground mb-4">
                If you want to own the full translation pipeline, here is a minimal Node.js script
                that translates a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                file using the DeepL API while preserving{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                tokens. DeepL supports XML tag protection — wrap tokens before sending and unwrap
                after:
              </p>
              <CodeBlock>{`// translate-extension.mjs
// Requires: npm install deepl-node
// Uses the DeepL free API tier (500k chars/month)

import * as deepl from "deepl-node";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const DEEPL_KEY = process.env.DEEPL_API_KEY;
const TARGET_LANGS = ["DE", "FR", "JA", "ES", "PT-BR", "ZH"];

const translator = new deepl.Translator(DEEPL_KEY);
const source = JSON.parse(readFileSync("_locales/en/messages.json", "utf8"));

const TOKEN_RE = /\\$([A-Z0-9_]+)\\$/g;

async function translateEntry(messageStr, targetLang) {
  // Wrap $TOKEN$ as <keep>TOKEN</keep> so DeepL ignores it
  const wrapped = messageStr.replace(TOKEN_RE, (_, name) => \`<keep>\${name}</keep>\`);

  const result = await translator.translateText(wrapped, "en", targetLang, {
    tagHandling: "xml",
    ignoreTags: ["keep"],
  });

  // Restore $TOKEN$ from <keep>TOKEN</keep>
  return result.text.replace(/<keep>([^<]+)<\\/keep>/g, (_, name) => \`$\${name}$\`);
}

for (const lang of TARGET_LANGS) {
  const output = {};

  for (const [key, entry] of Object.entries(source)) {
    const translated = await translateEntry(entry.message, lang);
    output[key] = { ...entry, message: translated };
  }

  const dir = join("_locales", lang.toLowerCase().replace("-", "_"));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "messages.json"), JSON.stringify(output, null, 2));
  console.log(\`Written: \${dir}/messages.json\`);
}`}</CodeBlock>
              <Callout type="warning">
                Always test output for a few locales before running the full batch, and verify that{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                tokens are intact in the output files. A typical extension{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                with 80 keys across 10 languages is around 8,000–15,000 characters — well within the
                DeepL free tier of 500,000 characters per month.
              </Callout>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What to check before shipping translated files
              </h2>
              <p className="text-muted-foreground mb-4">
                Whether you translate manually, with a script, or with a service, run these checks
                before packaging your extension:
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Check</th>
                      <th className="text-left px-4 py-3 font-semibold">Why it matters</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CHECKLIST.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.check}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.why}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4">
                See{" "}
                <Link
                  href="/guides/validate-messages-json"
                  className="text-primary hover:underline"
                >
                  Validate messages.json before shipping
                </Link>{" "}
                for ready-to-run validation scripts covering all of these checks.
              </p>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The _locales folder structure
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome, Firefox, Edge, Safari, and Opera all expect the same folder layout. Locale
                codes use underscores, not hyphens (
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_BR</code> not{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt-BR</code>). The{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                in{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  manifest.json
                </code>{" "}
                must match one of the folder names exactly:
              </p>
              <CodeBlock>{`_locales/
  en/
    messages.json    ← default_locale
  de/
    messages.json
  fr/
    messages.json
  ja/
    messages.json
  es/
    messages.json
  pt_BR/             ← underscore, not hyphen
    messages.json
  zh_CN/
    messages.json

manifest.json
  "default_locale": "en"   ← must match a _locales/ folder name`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                See{" "}
                <Link
                  href="/guides/chrome-extension-i18n-locales-structure"
                  className="text-primary hover:underline"
                >
                  Chrome extension i18n: _locales structure and default_locale
                </Link>{" "}
                for the full reference including supported locale codes.
              </p>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Summary: which approach fits your situation
              </h2>
              <div className="space-y-3">
                <SummaryRow
                  situation="Solo or small team, extension with fewer than 200 keys, infrequent updates"
                  recommendation="Upload → pay once → download. No setup, no subscription."
                  highlight
                />
                <SummaryRow
                  situation="Comfortable with Node.js, want full control, within DeepL free tier"
                  recommendation="DIY script with deepl-node and XML tag protection for placeholders."
                />
                <SummaryRow
                  situation="Open-source extension, want community translators"
                  recommendation="Crowdin or Lokalise — both have free tiers for open-source projects and community translation workflows."
                />
                <SummaryRow
                  situation="Team shipping weekly updates across 20+ locales with human translators"
                  recommendation="A TMS subscription is justified. Evaluate Lokalise, Phrase, or Crowdin based on file format support and translator UX."
                />
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate your extension without a subscription
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack is the upload → pay once → download option. Upload your source{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                , choose your target languages, and download a ZIP with the correct{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  _locales/&#123;lang&#125;/messages.json
                </code>{" "}
                structure. Placeholder tokens are preserved automatically. No account required.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my extension →
              </Link>
            </section>

            {/* Related guides */}
            <section>
              <h2 className="text-xl font-bold tracking-tight mb-4">Related guides</h2>
              <div className="grid gap-3">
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
                <RelatedLink
                  href="/guides/chrome-extension-i18n-locales-structure"
                  title="Chrome extension i18n: _locales structure and default_locale"
                  description="How to set up the _locales folder, what default_locale does in manifest.json, and how Chrome picks the right messages.json at runtime."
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

function OptionCard({
  label,
  title,
  pros,
  cons,
}: {
  label: string;
  title: string;
  pros: string[];
  cons: string[];
}) {
  return (
    <div className="border border-border rounded-xl p-5">
      <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
      <p className="font-semibold text-sm mb-4">{title}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-2">
            Advantages
          </p>
          <ul className="space-y-1.5">
            {pros.map((p, i) => (
              <li key={i} className="text-xs text-muted-foreground flex gap-2">
                <span className="shrink-0 text-green-600 dark:text-green-400 mt-px">+</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-2">Trade-offs</p>
          <ul className="space-y-1.5">
            {cons.map((c, i) => (
              <li key={i} className="text-xs text-muted-foreground flex gap-2">
                <span className="shrink-0 text-red-500 dark:text-red-400 mt-px">–</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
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

const TMS_ROWS = [
  {
    platform: "Crowdin",
    free: "Open-source projects only",
    paid: "~$50/month (Basic)",
    setup: "Account + project + GitHub integration",
  },
  {
    platform: "Lokalise",
    free: "14-day trial only",
    paid: "~$120/month (Start)",
    setup: "Account + project + API key or GitHub sync",
  },
  {
    platform: "Phrase",
    free: "14-day trial only",
    paid: "~$30/month (Starter, limited keys)",
    setup: "Account + project + format config",
  },
  {
    platform: "Localazy",
    free: "Up to 1,000 source keys",
    paid: "~$20/month (Startup)",
    setup: "Account + project + CLI or GitHub integration",
  },
  {
    platform: "Weblate",
    free: "Self-hosted (free); cloud has free tier",
    paid: "~$30/month (Basic cloud)",
    setup: "Account + project + VCS integration",
  },
];

const CHECKLIST = [
  {
    check: "All locale files parse as valid JSON",
    why: "A JSON syntax error silently falls back to the default_locale — broken locale, no error shown",
  },
  {
    check: 'Every entry has a "message" field',
    why: "chrome.i18n.getMessage() returns an empty string for entries missing the message field",
  },
  {
    check: "All keys from the source file exist in every translated file",
    why: "Missing keys silently fall back to the source language string",
  },
  {
    check: "$PLACEHOLDER$ tokens unchanged in translated files",
    why: "A renamed or translated token causes the browser to render the literal token text in the UI",
  },
  {
    check: "Locale folder names use underscores (pt_BR, zh_CN)",
    why: "Hyphenated folder names (pt-BR) cause the extension to fail to load",
  },
  {
    check: "default_locale in manifest.json matches a _locales/ folder",
    why: 'Extension fails to load: "Catalog file is missing for locale"',
  },
];
