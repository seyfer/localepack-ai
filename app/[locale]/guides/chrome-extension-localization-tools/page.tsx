import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/chrome-extension-localization-tools" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "Best tools for Chrome extension localization",
    description:
      "An honest comparison of tools that translate Chrome extension messages.json files: LocalePack, Crowdin, Lokalise, Phrase, POEditor, Localazy, Weblate, and Localeship — setup overhead, pricing models, and placeholder safety.",
    alternates,
    openGraph: {
      title: "Best tools for Chrome extension localization",
      description:
        "LocalePack, Crowdin, Lokalise, Phrase, POEditor, Localazy, Weblate, and Localeship compared for translating Chrome extension messages.json files.",
      ...openGraphHref,
      type: "article",
    },
  };
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">{children}</code>;
}

function GuideLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-foreground underline underline-offset-4 hover:text-primary transition-colors"
    >
      {children}
    </Link>
  );
}

type ToolCardProps = {
  name: string;
  category: string;
  children: React.ReactNode;
};

function ToolCard({ name, category, children }: ToolCardProps) {
  return (
    <div className="border border-border rounded-lg p-5">
      <div className="flex items-center gap-3 mb-2">
        <h3 className="text-lg font-bold tracking-tight">{name}</h3>
        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
          {category}
        </span>
      </div>
      <div className="text-sm text-muted-foreground space-y-2">{children}</div>
    </div>
  );
}

export default async function ChromeExtensionLocalizationTools({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "Best tools for Chrome extension localization",
    datePublished: "2026-07-03",
    dateModified: "2026-07-03",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "Best tools for Chrome extension localization",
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
            <span className="text-foreground">Chrome extension localization tools</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-07-03" className="text-sm text-muted-foreground block mb-4">
              July 3, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Best tools for Chrome extension localization
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Translating a Chrome extension means handling a specific format —{" "}
              <Code>_locales/&#123;lang&#125;/messages.json</Code> with <Code>$PLACEHOLDER$</Code>{" "}
              tokens that must survive translation byte-for-byte — plus, optionally, your Chrome Web
              Store listing. Several very different kinds of tools can do it. This is an honest map
              of the options: full translation-management platforms, pay-once services, and
              open-source, with the tradeoffs that actually matter for an extension developer.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What to evaluate before comparing names
              </h2>
              <p className="text-muted-foreground mb-4">
                Four questions separate the tools faster than any feature list:
              </p>
              <ul className="space-y-2 text-muted-foreground list-disc pl-5 mb-4">
                <li>
                  <strong className="text-foreground">Format awareness.</strong> Does it parse{" "}
                  <Code>messages.json</Code> natively — preserving <Code>description</Code> fields,{" "}
                  <Code>placeholders</Code> definitions, and <Code>$TOKEN$</Code> syntax — or does
                  it treat your file as generic key-value JSON?
                </li>
                <li>
                  <strong className="text-foreground">Setup overhead.</strong> Do you create a
                  project, invite members, configure a sync pipeline — or upload a file and download
                  the result?
                </li>
                <li>
                  <strong className="text-foreground">Pricing model.</strong> Monthly subscription
                  (priced for ongoing teams) vs pay-per-use (priced for shipping a release).
                </li>
                <li>
                  <strong className="text-foreground">Scope.</strong> In-extension strings, the
                  Chrome Web Store listing, or both? They are different problems — see{" "}
                  <GuideLink href="/guides/store-listing-vs-in-extension-i18n">
                    store listing vs in-extension i18n
                  </GuideLink>
                  .
                </li>
              </ul>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The tools</h2>
              <div className="space-y-4">
                <ToolCard name="LocalePack" category="pay once">
                  <p>
                    Built specifically for this format: upload <Code>messages.json</Code>, pick
                    languages, download a ready <Code>_locales</Code> ZIP. Placeholders are
                    preserved exactly, <Code>description</Code> fields are used as AI translation
                    context, and Chrome Web Store listing translation is covered too. No account
                    setup, no subscription — pay per translation order.
                  </p>
                  <p>
                    Honest limits: it is not a TMS. There is no translation memory shared across a
                    team, no in-context review workflow, no repo sync. It is the fast path from an
                    English extension to 52 shipped locales.
                  </p>
                </ToolCard>

                <ToolCard name="Crowdin" category="TMS · subscription">
                  <p>
                    Full translation-management platform with native "Chrome JSON" format support,
                    GitHub sync, translation memory, and reviewer workflows. The right choice for
                    teams localizing continuously with human translators or a hybrid pipeline.
                    Requires project setup and a subscription. Full comparison:{" "}
                    <GuideLink href="/guides/localepack-vs-crowdin-messages-json">
                      LocalePack vs Crowdin for messages.json
                    </GuideLink>
                    .
                  </p>
                </ToolCard>

                <ToolCard name="Lokalise" category="TMS · subscription">
                  <p>
                    Developer-oriented TMS with strong API/CLI tooling and integrations. Handles
                    Chrome extension JSON well inside a continuous localization pipeline; priced and
                    structured for ongoing team use rather than a one-off release. Full comparison:{" "}
                    <GuideLink href="/guides/localepack-vs-lokalise-chrome-extensions">
                      LocalePack vs Lokalise for Chrome extensions
                    </GuideLink>
                    .
                  </p>
                </ToolCard>

                <ToolCard name="Phrase" category="TMS · enterprise">
                  <p>
                    Enterprise localization suite that documents "Chrome Messages JSON" as a
                    supported format. Deep workflow features, enterprise pricing and positioning —
                    usually more machinery than a single extension needs. Full comparison:{" "}
                    <GuideLink href="/guides/localepack-vs-phrase-nextjs-json">
                      LocalePack vs Phrase for JSON translation
                    </GuideLink>
                    .
                  </p>
                </ToolCard>

                <ToolCard name="POEditor" category="TMS · freemium">
                  <p>
                    Lighter-weight TMS with string-count pricing and a free tier for small projects.
                    A reasonable middle ground if you want collaborative editing without enterprise
                    pricing; still project-based setup. Full comparison:{" "}
                    <GuideLink href="/guides/localepack-vs-poeditor-i18next-json">
                      LocalePack vs POEditor
                    </GuideLink>
                    .
                  </p>
                </ToolCard>

                <ToolCard name="Localazy" category="TMS · subscription">
                  <p>
                    Publishes a dedicated Chrome i18n integration with placeholder detection and
                    continuous delivery of translations. Subscription-based, workflow-oriented —
                    closer to Crowdin/Lokalise than to a pay-once service.
                  </p>
                </ToolCard>

                <ToolCard name="Weblate" category="open source">
                  <p>
                    Open-source, self-hostable platform with a "WebExtension JSON" format for
                    Chrome/Firefox files. Free if you run it yourself (hosted plans exist), with the
                    operational cost that implies: hosting, upgrades, and configuring the
                    translation workflow. Best when open source or data locality is a hard
                    requirement.
                  </p>
                </ToolCard>

                <ToolCard name="Localeship" category="store listing · pay per use">
                  <p>
                    Focused exclusively on Chrome Web Store <em>listing</em> translation — not
                    in-extension <Code>messages.json</Code> strings. Pay-per-use like LocalePack. If
                    listing copy is your only need, both work; the difference is whether you also
                    want in-product strings handled in the same order. Full comparison:{" "}
                    <GuideLink href="/guides/localepack-vs-localeship-chrome-store-listing">
                      LocalePack vs Localeship
                    </GuideLink>
                    .
                  </p>
                </ToolCard>
              </div>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">At a glance</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="py-2 pr-4 font-semibold">Tool</th>
                      <th className="py-2 pr-4 font-semibold">Model</th>
                      <th className="py-2 pr-4 font-semibold">messages.json</th>
                      <th className="py-2 pr-4 font-semibold">Store listing</th>
                      <th className="py-2 font-semibold">Setup</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    {[
                      ["LocalePack", "Pay once", "Native", "Yes", "None — upload & go"],
                      ["Crowdin", "Subscription", "Native", "Via workflow", "Project + sync"],
                      ["Lokalise", "Subscription", "Native", "Via workflow", "Project + sync"],
                      ["Phrase", "Subscription", "Native", "Via workflow", "Project + sync"],
                      ["POEditor", "Freemium", "As JSON", "No", "Project"],
                      ["Localazy", "Subscription", "Native", "No", "Project + CLI"],
                      ["Weblate", "Open source", "Native", "No", "Self-host"],
                      ["Localeship", "Pay per use", "No", "Yes", "None"],
                    ].map(row => (
                      <tr key={row[0]} className="border-b border-border/50">
                        <td className="py-2 pr-4 font-medium text-foreground">{row[0]}</td>
                        <td className="py-2 pr-4">{row[1]}</td>
                        <td className="py-2 pr-4">{row[2]}</td>
                        <td className="py-2 pr-4">{row[3]}</td>
                        <td className="py-2">{row[4]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Which one should you use?</h2>
              <ul className="space-y-3 text-muted-foreground list-disc pl-5">
                <li>
                  <strong className="text-foreground">
                    Solo developer or small team shipping a release:
                  </strong>{" "}
                  a pay-once service. You want translated files today, not a localization platform
                  to administer.
                </li>
                <li>
                  <strong className="text-foreground">
                    Team with continuous localization and human reviewers:
                  </strong>{" "}
                  a TMS — Crowdin or Lokalise. The subscription buys you sync, memory, and review
                  workflows you will actually use.
                </li>
                <li>
                  <strong className="text-foreground">Open source or self-hosting mandate:</strong>{" "}
                  Weblate.
                </li>
                <li>
                  <strong className="text-foreground">Only the store listing:</strong> LocalePack or
                  Localeship — both pay-per-use; LocalePack also covers in-extension strings in the
                  same order.
                </li>
              </ul>
              <p className="text-muted-foreground mt-4">
                Whichever tool you pick, translation quality depends on the file you feed it — see{" "}
                <GuideLink href="/guides/improve-ai-translation-quality-messages-json">
                  how to improve AI translation quality in messages.json
                </GuideLink>{" "}
                and{" "}
                <GuideLink href="/guides/validate-messages-json">
                  validate messages.json before shipping
                </GuideLink>
                .
              </p>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                The no-setup option: try LocalePack
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Upload your <Code>messages.json</Code>, choose from 52 languages, and download a
                ready-to-ship <Code>_locales</Code> ZIP with every placeholder preserved. No project
                setup, no subscription — pay once per order, with Chrome Web Store listing
                translation available in the same flow.
              </p>
              <Link
                href="/messages-json-translator"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my extension →
              </Link>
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
