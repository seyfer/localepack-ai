import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/store-listing-vs-in-extension-i18n" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "Store listing localization vs in-extension i18n (Chrome + AMO pitfalls)",
    description:
      "The difference between localizing your Chrome Web Store or AMO listing and localizing in-extension strings via messages.json — and the __MSG_ pattern that bridges them.",
    alternates,
    openGraph: {
      title: "Store listing localization vs in-extension i18n (Chrome + AMO pitfalls)",
      description:
        "The difference between localizing your Chrome Web Store or AMO listing and localizing in-extension strings — and the __MSG_ pattern that bridges them.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function StoreListingVsInExtensionI18n({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "Store listing localization vs in-extension i18n (Chrome + AMO pitfalls)",
    datePublished: "2026-02-21",
    dateModified: "2026-02-21",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "Store listing localization vs in-extension i18n",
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
            <span className="text-foreground">Store listing vs in-extension i18n</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-02-21" className="text-sm text-muted-foreground block mb-4">
              February 21, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Store listing localization vs in-extension i18n (Chrome + AMO pitfalls)
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Every browser extension has <em>two</em> public-facing layers of text: the{" "}
              <strong className="text-foreground">store listing</strong> (what users see before they
              install) and the <strong className="text-foreground">in-extension strings</strong>{" "}
              (what users see after they install). These are localised through completely different
              systems. Confusing the two is one of the most common extension i18n mistakes — and it
              leads to partial translations, broken store pages, and missed international users.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The two layers, explained</h2>
              <p className="text-muted-foreground mb-4">Here is the split in plain terms:</p>
              <div className="space-y-4">
                <ComparisonCard
                  title="In-extension strings"
                  source={
                    <>
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales/*/messages.json
                      </code>
                    </>
                  }
                  examples="Popup text, toolbar badge label, options page strings, content script UI, notification bodies"
                  api={
                    <>
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        chrome.i18n.getMessage()
                      </code>{" "}
                      /{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        browser.i18n.getMessage()
                      </code>
                    </>
                  }
                  variant="extension"
                />
                <ComparisonCard
                  title="Store listing"
                  source="Chrome Developer Dashboard / AMO developer hub / App Store Connect"
                  examples="Extension name on store page, store description, screenshots, promotional text, category tags"
                  api="Manual entry in each platform's developer console"
                  variant="store"
                />
              </div>
              <Callout type="info">
                Translating{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                does <strong>not</strong> translate your store listing. Translating your store
                listing does <strong>not</strong> translate what users see inside the extension.
                They are completely independent.
              </Callout>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The __MSG_ bridge in Chrome
              </h2>
              <p className="text-muted-foreground mb-4">
                There is <em>one</em> exception to the separation: Chrome allows{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                tokens in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>{" "}
                fields. When Chrome reads your manifest, it substitutes these tokens with the
                matching key from the active locale&rsquo;s{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>
                :
              </p>
              <CodeBlock>{`// manifest.json
{
  "manifest_version": 3,
  "name": "__MSG_appName__",
  "description": "__MSG_appDescription__",
  "default_locale": "en",
  "version": "1.0.0"
}

// _locales/en/messages.json
{
  "appName": {
    "message": "Tab Manager Pro",
    "description": "Extension name displayed in Chrome toolbar and Web Store."
  },
  "appDescription": {
    "message": "Manage, search, and organize your browser tabs effortlessly.",
    "description": "Short description shown on the Chrome Web Store listing."
  }
}

// _locales/de/messages.json
{
  "appName": {
    "message": "Tab Manager Pro",
    "description": "Extension name displayed in Chrome toolbar and Web Store."
  },
  "appDescription": {
    "message": "Verwalten, suchen und organisieren Sie Ihre Browser-Tabs mühelos.",
    "description": "Short description shown on the Chrome Web Store listing."
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                With this setup, Chrome pulls the extension name and description from{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                and displays the correct locale in both:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 mt-2">
                <li>The Chrome toolbar (extension name, tooltip)</li>
                <li>
                  The Chrome Web Store listing page (if no separate listing localisation is
                  uploaded)
                </li>
              </ul>
              <Callout type="warning">
                Chrome Web Store shows{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  __MSG_appDescription__
                </code>{" "}
                as the listing description <em>only if</em> you have not entered a separate
                description in the Chrome Developer Dashboard for that locale. If you upload a
                per-locale listing in the dashboard, that dashboard text takes priority over the
                manifest substitution.
              </Callout>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Chrome Web Store listing localisation
              </h2>
              <p className="text-muted-foreground mb-4">
                The Chrome Developer Dashboard has a dedicated &ldquo;Store Listing&rdquo; tab where
                you can enter per-locale marketing text that is independent of your extension code:
              </p>
              <div className="space-y-4">
                <InfoCard
                  title="What's controlled by the dashboard"
                  body={
                    <ul className="space-y-1 list-disc list-inside">
                      <li>
                        <strong className="text-foreground">Detailed description</strong> — the long
                        store page description (up to 16,000 characters)
                      </li>
                      <li>
                        <strong className="text-foreground">Screenshots</strong> — per-locale
                        screenshots with localised UI
                      </li>
                      <li>
                        <strong className="text-foreground">Promotional tiles</strong> — small,
                        large, and marquee promotional images
                      </li>
                      <li>
                        <strong className="text-foreground">Category &amp; tags</strong> — store
                        categorisation
                      </li>
                    </ul>
                  }
                />
                <InfoCard
                  title="What's controlled by __MSG_ (or entered directly)"
                  body={
                    <ul className="space-y-1 list-disc list-inside">
                      <li>
                        <strong className="text-foreground">Extension name</strong> — from{" "}
                        <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                          __MSG_appName__
                        </code>{" "}
                        in manifest, or a fixed string
                      </li>
                      <li>
                        <strong className="text-foreground">Short description</strong> — from{" "}
                        <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                          __MSG_appDescription__
                        </code>{" "}
                        in manifest, or a fixed string (max 132 characters)
                      </li>
                    </ul>
                  }
                />
              </div>
              <p className="text-muted-foreground mt-4">
                The recommended approach: use{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_appName__
                </code>{" "}
                and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_appDescription__
                </code>{" "}
                in your manifest so that the name and short description are automatically localised
                from{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>
                . Then enter the detailed description in each locale separately in the dashboard.
                This minimises duplication while ensuring both layers are localised.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                AMO (Firefox) listing localisation
              </h2>
              <p className="text-muted-foreground mb-4">
                AMO (addons.mozilla.org) works differently from Chrome in a few important ways:
              </p>
              <div className="space-y-4">
                <InfoCard
                  title="AMO displays __MSG_ substitutions automatically"
                  body={
                    <>
                      Like Chrome, Firefox resolves{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_appName__
                      </code>{" "}
                      and{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_appDescription__
                      </code>{" "}
                      from your{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      files. AMO shows the resolved name and description for the visitor&rsquo;s
                      locale on the add-on listing page.
                    </>
                  }
                />
                <InfoCard
                  title="AMO has a separate 'Describe' section"
                  body={
                    <>
                      In the AMO developer hub, under &ldquo;Manage Listing,&rdquo; there is a
                      per-locale &ldquo;Describe&rdquo; section where you can enter a longer
                      summary, release notes, and other marketing copy. This text appears on the
                      public listing and is <em>not</em> read from{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>
                      .
                    </>
                  }
                />
                <InfoCard
                  title="AMO does NOT sync listing text from _locales"
                  body="A common misconception: developers assume that translating messages.json will automatically update their AMO listing description. It does not. The add-on name and short description use __MSG_ substitution, but the detailed listing text must be entered separately in the AMO developer hub for each locale you want to support."
                />
              </div>
              <Callout type="warning">
                AMO reviewers see your extension in their own locale setting. If your{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                translations are incomplete or placeholder-mangled, the reviewer sees broken text.
                This can lead to review delays or rejection comments. Complete, accurate
                translations improve your chances of a smooth AMO review.
              </Callout>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Side-by-side: Chrome vs AMO vs Safari
              </h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Aspect</th>
                      <th className="text-left px-4 py-3 font-semibold">Chrome</th>
                      <th className="text-left px-4 py-3 font-semibold">Firefox (AMO)</th>
                      <th className="text-left px-4 py-3 font-semibold">Safari</th>
                    </tr>
                  </thead>
                  <tbody>
                    {STORE_COMPARISON.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.aspect}</td>
                        <td className="px-4 py-3 text-xs font-mono">{row.chrome}</td>
                        <td className="px-4 py-3 text-xs font-mono">{row.firefox}</td>
                        <td className="px-4 py-3 text-xs font-mono">{row.safari}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Why both layers matter for international reach
              </h2>
              <p className="text-muted-foreground mb-4">
                Store listing localisation and in-extension localisation serve different stages of
                the user journey:
              </p>
              <div className="space-y-4">
                <StepCard
                  number={1}
                  title="Discovery (store listing)"
                  body="A developer or user searching the Chrome Web Store or AMO in German sees your extension name, description, and screenshots. If these are in English only, the listing ranks lower in local search results and the user is less likely to click."
                />
                <StepCard
                  number={2}
                  title="Decision (store listing)"
                  body="The user reads the detailed description and reviews screenshots. Localised marketing copy and screenshots showing a native-language UI dramatically increase install rates in non-English markets."
                />
                <StepCard
                  number={3}
                  title="Usage (in-extension strings)"
                  body={
                    <>
                      After install, the user interacts with the extension popup, options page, and
                      content script UI.{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      translations determine this experience. If the listing was localised but the
                      extension itself is English-only, users feel misled.
                    </>
                  }
                />
                <StepCard
                  number={4}
                  title="Retention (both)"
                  body="An extension with consistent localisation — store listing and in-extension UI both in the user's language — builds trust and reduces uninstalls. The user never encounters a jarring language switch."
                />
              </div>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The __MSG_ pattern: what it covers and what it doesn&rsquo;t
              </h2>
              <p className="text-muted-foreground mb-4">
                Here is the exact scope of{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                substitution in manifest fields:
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Manifest field</th>
                      <th className="text-left px-4 py-3 font-semibold">__MSG_ substitution?</th>
                      <th className="text-left px-4 py-3 font-semibold">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MSG_SCOPE_TABLE.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs font-mono">{row.field}</td>
                        <td className="px-4 py-3 text-xs">
                          {row.supported ? (
                            <span className="text-green-600 dark:text-green-400 font-semibold">
                              ✓ Yes
                            </span>
                          ) : (
                            <span className="text-red-600 dark:text-red-400 font-semibold">
                              ✗ No
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4 text-sm">
                In practice, most developers use{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">__MSG_</code> for
                just two fields:{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">name</code> and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  description
                </code>
                . These are the only two manifest fields that appear in the store listing.
              </p>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Common pitfalls</h2>
              <div className="space-y-4">
                <MistakeItem
                  mistake="Translating messages.json and assuming the store listing is done"
                  detail={
                    <>
                      The most common mistake.{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      translations only affect what{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        getMessage()
                      </code>{" "}
                      returns at runtime, plus the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">name</code> /{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        description
                      </code>{" "}
                      fields in manifest.json (via{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">__MSG_</code>
                      ). The detailed store description, screenshots, and promotional text must be
                      entered separately in each store&rsquo;s developer console.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Hardcoding name/description in manifest.json instead of using __MSG_"
                  detail={
                    <>
                      If your manifest has{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        &quot;name&quot;: &quot;Tab Manager Pro&quot;
                      </code>{" "}
                      (a literal string), Chrome and Firefox will always show that English string
                      regardless of locale — even though you have a perfectly good translation in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales/de/messages.json
                      </code>
                      . Use{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        &quot;name&quot;: &quot;__MSG_appName__&quot;
                      </code>{" "}
                      to enable automatic locale switching.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Only localising the store listing, not in-extension strings"
                  detail="Some developers translate their Chrome Web Store description into multiple languages but leave the extension UI in English only. The user installs based on a localised listing, then opens the popup to find English-only text. This mismatch damages trust and increases uninstall rates."
                />
                <MistakeItem
                  mistake="Forgetting AMO listing text is separate from _locales"
                  detail={
                    <>
                      On AMO, the add-on name and short description come from{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">__MSG_</code>{" "}
                      substitution automatically. But the detailed &ldquo;About this add-on&rdquo;
                      text is entered in the AMO developer hub&rsquo;s &ldquo;Describe&rdquo;
                      section. Many developers localise{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      and expect AMO to pull the full description from it — it does not.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Using __MSG_ in fields where it's not supported"
                  detail={
                    <>
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">__MSG_</code>{" "}
                      substitution only works in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">name</code>,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        description
                      </code>
                      , and{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        short_name
                      </code>{" "}
                      in the manifest. Placing it in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        action.default_title
                      </code>{" "}
                      is also supported, but fields like{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        permissions
                      </code>
                      ,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        content_scripts
                      </code>
                      , or{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        version
                      </code>{" "}
                      do not support substitution.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Safari: App Store Connect is entirely separate"
                  detail={
                    <>
                      Safari Web Extensions ship via the App Store.{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">__MSG_</code>{" "}
                      substitution still works inside Safari for the toolbar and extension UI, but
                      the App Store listing (app name, subtitle, description, keywords, screenshots)
                      is managed entirely in App Store Connect. See the{" "}
                      <Link
                        href="/guides/safari-web-extensions-localization"
                        className="text-primary hover:underline"
                      >
                        Safari localization article
                      </Link>{" "}
                      for details.
                    </>
                  }
                />
              </div>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Recommended workflow</h2>
              <p className="text-muted-foreground mb-4">To localise both layers efficiently:</p>
              <div className="space-y-4">
                <StepCard
                  number={1}
                  title="Set up __MSG_ in manifest.json"
                  body={
                    <>
                      Use{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_appName__
                      </code>{" "}
                      and{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_appDescription__
                      </code>
                      . This lets both the in-extension UI and the basic store listing draw from the
                      same localised source.
                    </>
                  }
                />
                <StepCard
                  number={2}
                  title="Translate messages.json into your target locales"
                  body={
                    <>
                      Upload your source{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      to LocalePack, choose your target languages, and download the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales
                      </code>{" "}
                      ZIP. This handles all in-extension strings including{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        appName
                      </code>{" "}
                      and{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        appDescription
                      </code>
                      .
                    </>
                  }
                />
                <StepCard
                  number={3}
                  title="Enter detailed store listing copy per locale"
                  body="In the Chrome Developer Dashboard, AMO developer hub, or App Store Connect, enter the longer marketing description for each locale you want to support. This text is independent of messages.json."
                />
                <StepCard
                  number={4}
                  title="Upload localised screenshots"
                  body="Take screenshots of your extension UI in each locale (the in-extension strings are already localised from step 2). Upload these per-locale screenshots in each store's developer console."
                />
              </div>
            </section>

            {/* Section 10 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Quick reference: which text comes from where?
              </h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Text the user sees</th>
                      <th className="text-left px-4 py-3 font-semibold">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SOURCE_TABLE.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.text}</td>
                        <td className="px-4 py-3 text-xs font-mono">{row.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Localise your in-extension strings in minutes
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack handles the{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                side — including{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">appName</code>,{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  appDescription
                </code>
                , and all your in-extension strings with placeholder-safe translations. Upload,
                choose your target languages, pay once, and download a ready{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                ZIP. Then enter your store listing copy in each platform&rsquo;s developer console
                to complete both layers.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
                >
                  Translate extension strings →
                </Link>
                <Link
                  href="/store-listing"
                  className="inline-flex items-center justify-center rounded-md border border-border text-sm font-medium px-4 py-2 hover:bg-muted transition-colors"
                >
                  Translate store listing →
                </Link>
              </div>
            </section>

            {/* Back to blog */}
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

// --- Small components ---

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

function InfoCard({ title, body }: { title: string; body: React.ReactNode }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="font-semibold text-sm mb-2">{title}</p>
      <div className="text-sm text-muted-foreground leading-relaxed">{body}</div>
    </div>
  );
}

function MistakeItem({ mistake, detail }: { mistake: string; detail: React.ReactNode }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="font-semibold text-sm mb-1">{mistake}</p>
      <p className="text-sm text-muted-foreground leading-relaxed">{detail}</p>
    </div>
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

function ComparisonCard({
  title,
  source,
  examples,
  api,
  variant,
}: {
  title: string;
  source: React.ReactNode;
  examples: string;
  api: React.ReactNode;
  variant: "extension" | "store";
}) {
  const borderColor =
    variant === "extension"
      ? "border-blue-200 dark:border-blue-800"
      : "border-amber-200 dark:border-amber-800";
  const labelColor =
    variant === "extension"
      ? "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400"
      : "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400";
  return (
    <div className={`border rounded-lg p-4 ${borderColor}`}>
      <span
        className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full mb-3 ${labelColor}`}
      >
        {title}
      </span>
      <div className="space-y-2 text-sm">
        <div>
          <span className="text-xs font-semibold text-muted-foreground">Source:</span>{" "}
          <span className="text-muted-foreground">{source}</span>
        </div>
        <div>
          <span className="text-xs font-semibold text-muted-foreground">Examples:</span>{" "}
          <span className="text-muted-foreground">{examples}</span>
        </div>
        <div>
          <span className="text-xs font-semibold text-muted-foreground">API:</span>{" "}
          <span className="text-muted-foreground">{api}</span>
        </div>
      </div>
    </div>
  );
}

const STORE_COMPARISON = [
  {
    aspect: "Name / short desc source",
    chrome: "__MSG_ from messages.json",
    firefox: "__MSG_ from messages.json",
    safari: "__MSG_ (in-extension only)",
  },
  {
    aspect: "Detailed description source",
    chrome: "Developer Dashboard",
    firefox: "AMO developer hub",
    safari: "App Store Connect",
  },
  {
    aspect: "Screenshots source",
    chrome: "Developer Dashboard",
    firefox: "AMO developer hub",
    safari: "App Store Connect",
  },
  {
    aspect: "Store desc auto-syncs from _locales?",
    chrome: "No (name/desc only via __MSG_)",
    firefox: "No (name/desc only via __MSG_)",
    safari: "No",
  },
  {
    aspect: "Locale code format (store)",
    chrome: "en, de, ja, zh_CN",
    firefox: "en-US, de, ja, zh-CN",
    safari: "en-US, de-DE, ja, zh-Hans",
  },
  {
    aspect: "Listing preview before publish",
    chrome: "Yes (Developer Dashboard)",
    firefox: "Yes (AMO dev hub)",
    safari: "Yes (App Store Connect)",
  },
];

const MSG_SCOPE_TABLE = [
  {
    field: "name",
    supported: true,
    notes: "Extension name in toolbar and store listing",
  },
  {
    field: "short_name",
    supported: true,
    notes: "Shorter name for space-constrained UI",
  },
  {
    field: "description",
    supported: true,
    notes: "Short store description (max 132 chars on Chrome)",
  },
  {
    field: "action.default_title",
    supported: true,
    notes: "Toolbar button tooltip text",
  },
  {
    field: "version",
    supported: false,
    notes: "Must be a literal version string",
  },
  {
    field: "permissions",
    supported: false,
    notes: "Array of permission strings, not localisable",
  },
  {
    field: "content_scripts",
    supported: false,
    notes: "Match patterns and script paths are not localisable",
  },
  {
    field: "background.service_worker",
    supported: false,
    notes: "Script path, not localisable",
  },
];

const SOURCE_TABLE = [
  {
    text: "Extension name in browser toolbar",
    source: '__MSG_appName__ → messages.json "appName"',
  },
  {
    text: "Extension name on store page",
    source: "__MSG_appName__ (or dashboard override)",
  },
  {
    text: "Short description on store page",
    source: "__MSG_appDescription__ (or dashboard override)",
  },
  {
    text: "Detailed store page description",
    source: "Entered manually in store's developer console",
  },
  {
    text: "Store screenshots",
    source: "Uploaded per-locale in store's developer console",
  },
  {
    text: "Popup text / options page labels",
    source: "chrome.i18n.getMessage() → messages.json",
  },
  {
    text: "Content script UI strings",
    source: "chrome.i18n.getMessage() → messages.json",
  },
  {
    text: "Toolbar button tooltip",
    source: "__MSG_ or action.default_title → messages.json",
  },
];
