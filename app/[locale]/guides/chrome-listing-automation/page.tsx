import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

import { CopyableScriptBlock } from "./copyable-script-block";

const ARTICLE_PATH = "/guides/chrome-listing-automation" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "Automate Chrome Web Store listing translations with a console script",
    description:
      "How to bulk-fill all 52 Chrome Web Store listing translations at once using a browser console script — no manual copy-paste per language.",
    alternates,
    openGraph: {
      title: "Automate Chrome Web Store listing translations with a console script",
      description:
        "Bulk-fill all 52 CWS listing translations at once — no manual copy-paste per language.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function ChromeListingAutomation({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "Automate Chrome Web Store listing translations with a console script",
    datePublished: "2026-03-24",
    dateModified: "2026-03-24",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "Chrome listing automation",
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
            <Link href="/guides" className="hover:text-foreground transition-colors">
              Guides
            </Link>
            <span>/</span>
            <span className="text-foreground">Chrome listing automation</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-24" className="text-sm text-muted-foreground block mb-4">
              March 24, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Automate Chrome Web Store listing translations with a console script
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Chrome Web Store doesn&rsquo;t offer a bulk upload for store descriptions. With 52
              supported languages, manually switching and pasting each translation takes hours. This
              guide shows how to automate the entire process with a browser console script that
              fills every language in under a minute.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1: The problem */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The problem</h2>
              <p className="text-muted-foreground mb-4">
                The Chrome Developer Dashboard has a &ldquo;Store Listing&rdquo; tab where you enter
                per-language marketing text. But there&rsquo;s no bulk import &mdash; you have to:
              </p>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground mb-4">
                <li>Select a language from the dropdown</li>
                <li>Wait for the form to load</li>
                <li>Paste the translated description</li>
                <li>Repeat for every language (up to 52 times)</li>
              </ol>
              <p className="text-muted-foreground">
                The extension name and short description are controlled by{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  manifest.json
                </code>{" "}
                via{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  __MSG_appName__
                </code>{" "}
                and{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  __MSG_shortDesc__
                </code>{" "}
                &mdash; those are applied automatically from your{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                folder. But the detailed store description (up to 16,000 characters) must be entered
                manually in the dashboard for each language.
              </p>
            </section>

            {/* Section 2: What the script does */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">What the script does</h2>
              <p className="text-muted-foreground mb-4">
                The automation script runs in the browser console on the CWS Developer Dashboard.
                It:
              </p>
              <div className="space-y-3">
                <StepCard
                  number={1}
                  title="Creates a file picker"
                  body={
                    <>
                      A green button appears at the top of the page. You click it and select the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales
                      </code>{" "}
                      folder from the ZIP that LocalePack generated.
                    </>
                  }
                />
                <StepCard
                  number={2}
                  title="Reads all locale files"
                  body={
                    <>
                      The script scans every{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      inside{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales/
                      </code>{" "}
                      and extracts the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        storeDesc.message
                      </code>{" "}
                      value for each locale.
                    </>
                  }
                />
                <StepCard
                  number={3}
                  title="Fills each language automatically"
                  body="For each locale, it opens the CWS language dropdown, selects the matching language, waits for the form to load, and fills the description textarea."
                />
                <StepCard
                  number={4}
                  title="Reports results"
                  body={
                    <>
                      The console shows how many locales were filled and how many were skipped. You
                      click <strong>Save draft</strong> to commit the changes.
                    </>
                  }
                />
              </div>
              <Callout type="info">
                The script handles locale code differences automatically &mdash; for example,
                Chrome&rsquo;s locale code for Hebrew is{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">iw</code>, not{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">he</code>. The
                script maps these automatically.
              </Callout>
            </section>

            {/* Section 3: Prerequisites */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Prerequisites</h2>
              <p className="text-muted-foreground mb-4">Before running the script, you need:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>
                  A translated{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                  folder with{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    messages.json
                  </code>{" "}
                  files containing a{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">storeDesc</code>{" "}
                  key. You can generate this with{" "}
                  <Link href="/store-listing" className="text-primary hover:underline">
                    LocalePack&rsquo;s store listing translator
                  </Link>
                  .
                </li>
                <li>
                  Access to the{" "}
                  <a
                    href="https://chrome.google.com/webstore/devconsole"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Chrome Developer Dashboard
                  </a>{" "}
                  for your extension
                </li>
                <li>
                  The extension must already be published or in draft with at least one language
                </li>
              </ul>
            </section>

            {/* Section 4: Step by step */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Step-by-step instructions</h2>
              <div className="space-y-4">
                <StepCard
                  number={1}
                  title="Open the Store Listing tab"
                  body={
                    <>
                      Go to the{" "}
                      <a
                        href="https://chrome.google.com/webstore/devconsole"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        Chrome Developer Dashboard
                      </a>
                      , select your extension, and navigate to the <strong>Store Listing</strong>{" "}
                      tab. You should see the language dropdown labeled &ldquo;Current editing
                      language&rdquo;.
                    </>
                  }
                />
                <StepCard
                  number={2}
                  title="Open the browser console"
                  body={
                    <>
                      Press{" "}
                      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-xs font-mono">
                        F12
                      </kbd>{" "}
                      (or{" "}
                      <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-xs font-mono">
                        Cmd+Option+J
                      </kbd>{" "}
                      on Mac) to open Chrome DevTools, then switch to the <strong>Console</strong>{" "}
                      tab.
                    </>
                  }
                />
                <StepCard
                  number={3}
                  title="Allow pasting (if blocked)"
                  body={
                    <>
                      Chrome may block pasting in the console. If you see a warning, type{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        allow pasting
                      </code>{" "}
                      and press Enter. This is a one-time action per tab.
                    </>
                  }
                />
                <StepCard
                  number={4}
                  title="Paste and run the script"
                  body="Copy the script below (use the copy button), paste it into the console, and press Enter."
                />
                <StepCard
                  number={5}
                  title="Select the _locales folder"
                  body={
                    <>
                      A green file picker will appear at the top of the page. Click it and select
                      the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales
                      </code>{" "}
                      folder from your downloaded ZIP. The script will begin processing
                      automatically.
                    </>
                  }
                />
                <StepCard
                  number={6}
                  title="Save and verify"
                  body={
                    <>
                      When the console shows &ldquo;Done!&rdquo;, click <strong>Save draft</strong>{" "}
                      in the CWS dashboard. Then spot-check a few languages by switching the
                      dropdown &mdash; verify the description was filled correctly.
                    </>
                  }
                />
              </div>
            </section>

            {/* Section 5: The script */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The script</h2>
              <p className="text-muted-foreground mb-4">
                Copy the entire script and paste it into the Chrome DevTools console on the CWS
                Store Listing page. You can also{" "}
                <a
                  href="/api/download/cws-localization-script"
                  download
                  className="text-primary hover:underline"
                >
                  download it as a file
                </a>
                .
              </p>
              <CopyableScriptBlock />
            </section>

            {/* Section 6: Expected file format */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Expected file format</h2>
              <p className="text-muted-foreground mb-4">
                The script expects a standard{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder structure where each locale&rsquo;s{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                contains a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">storeDesc</code>{" "}
                key:
              </p>
              <CodeBlock>{`_locales/
├── en/
│   └── messages.json
├── fr/
│   └── messages.json
├── de/
│   └── messages.json
└── ... (one folder per language)

// Example: _locales/de/messages.json
{
  "appName": {
    "message": "Dunkelmodus",
    "description": "Extension name"
  },
  "shortDesc": {
    "message": "Dunkelmodus für Chrome mit einem Klick.",
    "description": "Short description (max 132 chars)"
  },
  "storeDesc": {
    "message": "🔥 Erleben Sie ultimativen visuellen Komfort...",
    "description": "Full store description (max 16000 chars)"
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 text-sm">
                The script only reads the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  storeDesc.message
                </code>{" "}
                field. If a locale file doesn&rsquo;t have a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">storeDesc</code>{" "}
                key, it&rsquo;s skipped with a console warning.
              </p>
            </section>

            {/* Section 7: Locale code mapping */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Locale code mapping</h2>
              <p className="text-muted-foreground mb-4">
                Chrome Web Store uses slightly different locale codes than the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder convention. The script handles these mappings automatically:
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">
                        <code className="font-mono text-xs">_locales</code> code
                      </th>
                      <th className="text-left px-4 py-3 font-semibold">CWS code</th>
                      <th className="text-left px-4 py-3 font-semibold">Language</th>
                    </tr>
                  </thead>
                  <tbody>
                    {LOCALE_MAPPINGS.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs font-mono">{row.locales}</td>
                        <td className="px-4 py-3 text-xs font-mono">{row.cws}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.language}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4 text-sm">
                All other locale codes are converted by replacing underscores with hyphens (e.g.{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt_BR</code>{" "}
                &rarr;{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt-BR</code>).
              </p>
            </section>

            {/* Section 8: Troubleshooting */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Troubleshooting</h2>
              <div className="space-y-4">
                <TroubleshootCard
                  problem="Console shows 'Could not find the language dropdown'"
                  solution="Make sure you're on the Store Listing tab (not Package, Privacy, or Distribution). The script looks for the heading 'Current editing language' — if CWS redesigned their UI, the XPath selectors may need updating."
                />
                <TroubleshootCard
                  problem="Some locales show '[code] not found in CWS language dropdown, skipping'"
                  solution="This means the locale exists in your _locales folder but isn't available in CWS for your extension. You may need to add the language in the CWS dashboard first (under 'Add a language')."
                />
                <TroubleshootCard
                  problem="Script runs too fast and misses some languages"
                  solution={
                    <>
                      The script waits 500ms between each language switch. If your connection is
                      slow, you can increase the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        ANIMATION_TIMEOUT
                      </code>{" "}
                      constant at the top of the script to 1000 or higher.
                    </>
                  }
                />
                <TroubleshootCard
                  problem="Chrome blocks pasting in the console"
                  solution={
                    <>
                      Type{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        allow pasting
                      </code>{" "}
                      in the console and press Enter. This is a Chrome security feature that only
                      needs to be done once per tab.
                    </>
                  }
                />
              </div>
            </section>

            {/* Section 9: Generate translations */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Generating the translated files
              </h2>
              <p className="text-muted-foreground mb-4">
                Before running the automation script, you need translated{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                files with the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">storeDesc</code>{" "}
                key. LocalePack generates these for you:
              </p>
              <div className="space-y-3">
                <StepCard
                  number={1}
                  title="Go to the store listing translator"
                  body={
                    <>
                      Open{" "}
                      <Link href="/store-listing" className="text-primary hover:underline">
                        localepack.app/store-listing
                      </Link>{" "}
                      and click &ldquo;Translate Store Listing&rdquo;.
                    </>
                  }
                />
                <StepCard
                  number={2}
                  title="Enter your listing text"
                  body="Fill in your extension name (75 chars), short description (132 chars), and full store description (16,000 chars). Character counters show remaining space."
                />
                <StepCard
                  number={3}
                  title="Select languages and pay"
                  body="Choose which languages to translate into (up to 51 target languages), review the price, and complete checkout."
                />
                <StepCard
                  number={4}
                  title="Download the ZIP"
                  body={
                    <>
                      Once translations are complete, download the ZIP. It contains a{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales
                      </code>{" "}
                      folder with{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      per language &mdash; ready for the automation script.
                    </>
                  }
                />
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate your Chrome Web Store listing
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack translates your store listing into up to 51 languages with
                marketing-quality AI translations. Download the{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                ZIP, run the automation script, and your CWS listing is fully localized in minutes.
              </p>
              <Link
                href="/store-listing"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate Store Listing &rarr;
              </Link>
            </section>

            {/* Back to blog */}
            <div className="pt-4">
              <Link
                href="/guides"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                &larr; Back to Guides
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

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

function StepCard({
  number,
  title,
  body,
}: {
  number: number;
  title: string;
  body: React.ReactNode;
}) {
  return (
    <div className="border border-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold">
          {number}
        </span>
        <p className="font-semibold text-sm">{title}</p>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}

function TroubleshootCard({ problem, solution }: { problem: string; solution: React.ReactNode }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="font-semibold text-sm mb-1">{problem}</p>
      <p className="text-sm text-muted-foreground leading-relaxed">{solution}</p>
    </div>
  );
}

const LOCALE_MAPPINGS = [
  { locales: "he", cws: "iw", language: "Hebrew" },
  { locales: "zh_CN", cws: "zh-CN", language: "Chinese (Simplified)" },
  { locales: "zh_TW", cws: "zh-TW", language: "Chinese (Traditional)" },
  { locales: "pt_BR", cws: "pt-BR", language: "Portuguese (Brazil)" },
  { locales: "pt_PT", cws: "pt-PT", language: "Portuguese (Portugal)" },
  { locales: "es_419", cws: "es-419", language: "Spanish (Latin America)" },
];
