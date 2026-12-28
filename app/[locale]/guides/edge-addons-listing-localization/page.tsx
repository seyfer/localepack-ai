import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/edge-addons-listing-localization" as const;

const TITLE = "Localizing your Edge Add-ons listing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: TITLE,
    description:
      "Why Partner Center shows only one listing language, how __MSG_ manifest references drive language detection, and the fields Edge requires per language.",
    alternates,
    openGraph: {
      title: TITLE,
      description:
        "Why Partner Center shows one language when your package has twenty, and the per-language fields the Edge Add-ons store requires.",
      ...openGraphHref,
      type: "article",
    },
  };
}

const FAQS = [
  {
    question: "Why does Partner Center show only one language in Store listings?",
    answer:
      "Because your manifest hardcodes name and description instead of using __MSG_ references. Microsoft states: “This happens when the manifest file uses hardcoded strings instead of localized message references.” Partner Center reads the __MSG_ placeholders in manifest name and description to work out which languages exist. With literal strings there is nothing to resolve, so it finds exactly one language — no matter how many folders sit in _locales.",
  },
  {
    question: "How do I add more listing languages to my Edge extension?",
    answer:
      "Set manifest name to __MSG_extensionName__ and description to __MSG_extensionDescription__, add default_locale, ship a messages.json under _locales for each language defining those keys, then repackage and re-upload. Microsoft warns: “If these message references are missing, the language will be skipped.” You can also add a language manually from the Add a language dropdown on the Store Listings page.",
  },
  {
    question: "Why is Extension name read-only in Partner Center?",
    answer:
      "Extension name and Short description are populated from the manifest and cannot be typed into Partner Center. Microsoft's documentation is explicit for the short description: “To edit the short description, you must update the description field in the manifest file of the extension package, and then re-upload the package.” The same applies to the name — update the manifest, create a new package, re-upload.",
  },
  {
    question: "What is the minimum description length for an Edge Add-ons listing?",
    answer:
      "Microsoft specifies “Minimum 250 characters, maximum 10,000 characters” for the Description field. The minimum is the part that catches people out: it is required for every language, so each translation must clear 250 characters too. A translated one-line pitch will not pass.",
  },
  {
    question: "Are Edge markets and languages the same setting?",
    answer:
      "No. Markets are configured on the Availability page and control where the extension can be installed. Languages are configured on the Store listings page and control which translations of your listing text exist. They are set independently — selling into Germany does not create a German listing, and adding a German listing does not make the extension available in Germany.",
  },
  {
    question: "Can I reuse my Chrome _locales folder for the Edge Add-ons store?",
    answer:
      "Yes, and you should. Microsoft points developers at chrome.i18n for extension internationalization, and Partner Center reads the same _locales/<code>/messages.json structure Chrome uses. One correctly named _locales tree serves Chrome runtime strings, Edge runtime strings and Edge listing-language detection at the same time.",
  },
];

export default async function EdgeAddonsListingLocalization({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: TITLE,
    datePublished: "2026-08-08",
    dateModified: "2026-08-08",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(TITLE, ARTICLE_PATH, undefined, locale);

  const faqJsonLd = generateFaqSchema(FAQS);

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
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
            <span className="text-foreground">Edge Add-ons listing localization</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-08-08" className="text-sm text-muted-foreground block mb-4">
              August 8, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{TITLE}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Microsoft Edge Add-ons is the one extension store that decides your listing languages
              by reading your{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
              folder &mdash; but only if your manifest points at it correctly. Get that one detail
              wrong and Partner Center shows a single language, with no error and no explanation.
              This guide covers the gotcha first, then the full per-language field set.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1: The gotcha */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The gotcha: a perfect _locales folder and still one language
              </h2>
              <p className="text-muted-foreground mb-4">
                You ship twenty locales. You upload the package. You open{" "}
                <strong>Store listings</strong> in Partner Center and there is one row: English. No
                validation error, no warning, no hint about what went wrong.
              </p>
              <p className="text-muted-foreground mb-4">
                Microsoft documents this under the heading{" "}
                <em>
                  &ldquo;If a single locale appears, but the package includes multiple
                  languages&rdquo;
                </em>
                , and the cause is one sentence long:
              </p>
              <Quote>
                This happens when the manifest file uses hardcoded strings instead of localized
                message references.
              </Quote>
              <Callout type="warning">
                <strong>Partner Center never reads your folder list.</strong> It reads the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">__MSG_</code>{" "}
                references in your manifest&rsquo;s{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">name</code> and{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  description
                </code>{" "}
                fields, then looks up those keys in each locale&rsquo;s{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                . Microsoft states it plainly: &ldquo;Partner Center uses these message references
                to identify available languages. If these message references are missing, the
                language will be skipped.&rdquo; A hardcoded manifest name means there are no
                references to follow, so every language is skipped except the default.
              </Callout>
              <p className="text-muted-foreground mt-4 mb-4">
                Side by side, the difference is two lines:
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 rounded-lg p-4">
                  <p className="text-xs font-bold text-red-700 dark:text-red-400 mb-2">
                    &#10007; One listing language
                  </p>
                  <pre className="text-xs font-mono leading-relaxed text-red-800 dark:text-red-300 overflow-x-auto">
                    <code>{`{
  "manifest_version": 3,
  "name": "Tab Manager",
  "description": "Groups your tabs.",
  "default_locale": "en"
}`}</code>
                  </pre>
                  <p className="text-xs text-red-700/80 dark:text-red-400/80 mt-2">
                    Literal strings. Nothing for Partner Center to resolve, so nothing to enumerate.
                  </p>
                </div>
                <div className="border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30 rounded-lg p-4">
                  <p className="text-xs font-bold text-green-700 dark:text-green-400 mb-2">
                    &#10003; Every locale detected
                  </p>
                  <pre className="text-xs font-mono leading-relaxed text-green-800 dark:text-green-300 overflow-x-auto">
                    <code>{`{
  "manifest_version": 3,
  "name": "__MSG_extensionName__",
  "description": "__MSG_extensionDescription__",
  "default_locale": "en"
}`}</code>
                  </pre>
                  <p className="text-xs text-green-700/80 dark:text-green-400/80 mt-2">
                    References Partner Center can follow into every{" "}
                    <code className="font-mono">messages.json</code>.
                  </p>
                </div>
              </div>
              <p className="text-muted-foreground mt-4 mb-4">
                Microsoft&rsquo;s own remediation snippet is exactly this shape:
              </p>
              <CodeBlock>{`{
    "manifest_version": 3,
    "name": "__MSG_extensionName__",
    "description": "__MSG_extensionDescription__"
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                plus, in Microsoft&rsquo;s words, &ldquo;Include a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                in your manifest, such as{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  {'"default_locale": "en"'}
                </code>
                &rdquo; and &ldquo;Make sure your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder contains a properly structured{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                file for each language.&rdquo;
              </p>
            </section>

            {/* Section 2: Diagnostic */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Diagnostic: &ldquo;I uploaded 20 locales and Partner Center shows only
                English&rdquo;
              </h2>
              <p className="text-muted-foreground mb-4">
                Work down this list in order. The first failing check is your answer.
              </p>
              <div className="space-y-3">
                <CheckCard
                  n={1}
                  title="Is manifest name a __MSG_ reference?"
                  body={
                    <>
                      Open the{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        manifest.json
                      </code>{" "}
                      <em>inside the uploaded ZIP</em>, not the one in your source tree. Build steps
                      substitute values more often than you would expect. If{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">name</code>{" "}
                      is a literal string, stop here &mdash; this is the bug.
                    </>
                  }
                />
                <CheckCard
                  n={2}
                  title="Is manifest description also a __MSG_ reference?"
                  body={
                    <>
                      Microsoft names both fields. Localizing only{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">name</code>{" "}
                      and leaving{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        description
                      </code>{" "}
                      hardcoded is a half-fix &mdash; and the description is what populates the{" "}
                      <strong>Description</strong> field on each language page.
                    </>
                  }
                />
                <CheckCard
                  n={3}
                  title="Is default_locale present?"
                  body={
                    <>
                      Required whenever{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales/
                      </code>{" "}
                      exists &mdash; without it the package will not even load in the browser. See{" "}
                      <Link
                        href="/guides/default-locale-rules-and-errors"
                        className="text-primary hover:underline"
                      >
                        default_locale rules and errors
                      </Link>{" "}
                      for the exact failure messages.
                    </>
                  }
                />
                <CheckCard
                  n={4}
                  title="Does every locale define both keys, spelled identically?"
                  body={
                    <>
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        __MSG_extensionName__
                      </code>{" "}
                      resolves the key{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        extensionName
                      </code>{" "}
                      &mdash; not{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        extension_name
                      </code>
                      , not{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        appName
                      </code>
                      . One renamed or missing key in one file removes one language. Microsoft:
                      &ldquo;If these message references are missing, the language will be
                      skipped.&rdquo;
                    </>
                  }
                />
                <CheckCard
                  n={5}
                  title="Is every messages.json valid, in folders with valid names?"
                  body={
                    <>
                      Each value must be an object with a{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        message
                      </code>{" "}
                      property &mdash; a bare string is not the format, and one trailing comma
                      invalidates the file. Folder names take underscores and exact casing:{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_BR</code>,
                      not{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt-BR</code>{" "}
                      or{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_br</code>.
                      See{" "}
                      <Link
                        href="/guides/validate-messages-json"
                        className="text-primary hover:underline"
                      >
                        validating messages.json
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/guides/chrome-extension-locale-codes"
                        className="text-primary hover:underline"
                      >
                        Chrome extension locale codes
                      </Link>
                      .
                    </>
                  }
                />
              </div>
              <Callout type="info">
                Because both the manifest and the message catalogue must change, the fix is never
                &ldquo;click something in Partner Center&rdquo;. It is: edit the manifest, rebuild
                the package, re-upload. Budget for that &mdash; certification, in Microsoft&rsquo;s
                words, &ldquo;can take up to seven business days&rdquo; after you submit.
              </Callout>
            </section>

            {/* Section 3: read-only fields */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Which fields come from the manifest and cannot be edited
              </h2>
              <p className="text-muted-foreground mb-4">
                Partner Center&rsquo;s <strong>Store listings</strong> page is a table with one row
                per language, each row leading to a <strong>Details for &lt;language&gt;</strong>{" "}
                page. Two fields on that page are populated from your package and are read-only
                there:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  The manifest{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">Name</code> field
                  populates <strong>Extension name</strong>.
                </ListItem>
                <ListItem>
                  The manifest{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    Description
                  </code>{" "}
                  field populates <strong>Description</strong>.
                </ListItem>
              </ul>
              <p className="text-muted-foreground mt-4 mb-4">
                Microsoft spells out the consequence for the short description:
              </p>
              <Quote>
                To edit the short description, you must update the description field in the manifest
                file of the extension package, and then re-upload the package.
              </Quote>
              <p className="text-muted-foreground mt-4">
                The same round trip applies to the extension name. This is the structural difference
                from the Chrome Web Store, where the long store description is dashboard-only text
                that never appears in your package. On Edge, your repository is the source of truth
                for the name and the short description &mdash; which is good news, because it means
                those two strings are versioned, diffable and translated by the same pipeline as
                your UI strings.
              </p>
              <Callout type="info">
                If your manifest short description and your listing copy have drifted apart, the
                manifest wins. Fix it in{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                and repackage rather than looking for an override in Partner Center &mdash; there is
                not one.
              </Callout>
            </section>

            {/* Section 4: required per language */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What is required per language, and what is not
              </h2>
              <p className="text-muted-foreground mb-4">
                Microsoft splits the required fields into two tiers, and the split is the thing to
                internalise before you add your tenth language:
              </p>
              <div className="space-y-3">
                <TierCard
                  tier="Required for EACH language in the package"
                  items={["Description", "Extension logo"]}
                  tone="strict"
                />
                <TierCard
                  tier="Required for AT LEAST ONE language"
                  items={["Extension name", "Short description"]}
                  tone="loose"
                />
              </div>
              <p className="text-muted-foreground mt-4 mb-4">
                So every language you enable costs you a full description and a logo. The
                description is the expensive half, because of its length rule:
              </p>
              <Quote>Minimum 250 characters, maximum 10,000 characters.</Quote>
              <Callout type="warning">
                The <strong>minimum</strong> is what catches people. Every language needs at least
                250 characters of description &mdash; a translated one-line pitch will not save. If
                you enable twelve languages you are committing to twelve descriptions of 250+
                characters each, not twelve translations of a tagline.
              </Callout>
              <p className="text-muted-foreground mt-4 mb-4">
                The asset requirements, all per language, with a <strong>Duplicate</strong> option
                below each field once uploaded that copies it to every other language:
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Asset</th>
                      <th className="text-left px-4 py-3 font-semibold">Required?</th>
                      <th className="text-left px-4 py-3 font-semibold">Size</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ASSETS.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs align-top">{row.asset}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground align-top">
                          {row.required}
                        </td>
                        <td className="px-4 py-3 text-xs font-mono text-muted-foreground align-top">
                          {row.size}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4 text-sm">
                Use <strong>Duplicate</strong> for anything without text baked into the image. A
                logo is almost always identical across languages; screenshots with visible UI copy
                are the case where duplicating costs you the localization you just paid for.
              </p>
            </section>

            {/* Section 5: search terms */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Search terms are per-language and invisible
              </h2>
              <p className="text-muted-foreground mb-4">
                Each <strong>Details for &lt;language&gt;</strong> page has its own{" "}
                <strong>Search terms</strong> box, and Microsoft notes the terms &ldquo;aren&rsquo;t
                displayed to users&rdquo;. The limits are specific:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  Up to a maximum of <strong>21 words</strong> total &mdash; whether used as single
                  words, phrases, or a combination of both.
                </ListItem>
                <ListItem>
                  Up to a maximum of <strong>seven search terms</strong> (single words or phrases).
                </ListItem>
                <ListItem>
                  Each search term is limited to <strong>30 characters</strong>.
                </ListItem>
              </ul>
              <Callout type="warning">
                Do not machine-translate your English keywords here. Search terms are the one field
                where a literal translation is usually wrong &mdash; German users search for
                different phrases than English users, not for translated English phrases. This field
                wants per-language keyword research, or nothing.
              </Callout>
            </section>

            {/* Section 6: markets vs languages */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Markets and languages are separate settings
              </h2>
              <p className="text-muted-foreground mb-4">
                They live on different pages of the submission flow and they control different
                things. Conflating them is the second most common Edge listing mistake after the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">__MSG_</code>{" "}
                one.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold" />
                      <th className="text-left px-4 py-3 font-semibold">Markets</th>
                      <th className="text-left px-4 py-3 font-semibold">Languages</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MARKETS_VS_LANGUAGES.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs font-semibold align-top">{row.aspect}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground align-top">
                          {row.markets}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground align-top">
                          {row.languages}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4">
                Microsoft notes that the default for markets is all markets, &ldquo;and that
                includes any future markets that are added later&rdquo;. So unless you deliberately
                narrowed it, you are already available everywhere &mdash; and a missing German
                listing is a translation gap, not an availability gap.
              </p>
              <Callout type="info">
                One consequence worth planning around: restricting markets after launch does not
                remove the extension from users who already installed it, but Microsoft states such
                a user &ldquo;doesn&rsquo;t have access to any future updates&rdquo;. Narrow markets
                deliberately, not as a side effect of tidying up a listing.
              </Callout>
            </section>

            {/* Section 7: adding a language */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Adding and removing languages
              </h2>
              <p className="text-muted-foreground mb-4">
                There are two routes into the language list, and they are not equivalent. The one
                you want is <strong>from the package</strong>: ship{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">__MSG_</code>{" "}
                references in the manifest plus a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                per locale, and Partner Center enumerates the languages for you &mdash; with the
                extension name and short description already translated, because they come from the
                catalogue.
              </p>
              <p className="text-muted-foreground mb-4">
                The manual route is the <strong>Add a language</strong> dropdown on the{" "}
                <strong>Store Listings</strong> page; selecting a language opens a new{" "}
                <strong>Details for &lt;language&gt;</strong> page for it, and a language row can be
                removed with <strong>Remove</strong> on that row. That gives you a listing page, but
                it does not give you translated in-extension strings and it does not translate the
                manifest-sourced fields. Treat it as a supplement. If you find yourself using it for
                ten languages, the real fix is upstream in the manifest.
              </p>
            </section>

            {/* Section 8: AI description */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The AI description generator
              </h2>
              <p className="text-muted-foreground mb-4">
                Partner Center offers an optional <strong>Generate with AI</strong> button below the
                Description box. It is worth knowing what it does before you lean on it for a dozen
                languages:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  It is powered by <strong>Azure OpenAI</strong>, generating from your uploaded
                  package (manifest, code files, image files), any screenshots you uploaded on the
                  language page, and optional prompt text you supply.
                </ListItem>
                <ListItem>
                  It works <strong>one language at a time, individually</strong>, and is
                  rate-limited to <strong>10 generations per hour</strong> &mdash; it is not a bulk
                  translation pass.
                </ListItem>
                <ListItem>
                  You can apply, edit or discard the result, and Microsoft is explicit that
                  &ldquo;you&rsquo;re responsible for the quality and accuracy of the final
                  description.&rdquo;
                </ListItem>
              </ul>
              <Callout type="warning">
                Generating each language independently from the package produces twelve descriptions
                that are not translations of each other. Different emphasis, different feature
                lists, possibly different claims &mdash; and you are accountable for all of them.
                For a consistent message, write and translate one description, and use the generator
                as a drafting aid rather than a localization pipeline.
              </Callout>
            </section>

            {/* Section 9: shared source */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                One _locales tree, two jobs
              </h2>
              <p className="text-muted-foreground mb-4">
                Microsoft&rsquo;s guidance for supporting multiple languages in extension code
                points straight at{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n
                </code>{" "}
                &mdash; the same API, the same catalogue format, the same folder layout as Chrome.
                Which means a single{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                tree is doing two unrelated jobs at once:
              </p>
              <CodeBlock>{`_locales/
├── en/messages.json
├── de/messages.json
├── ja/messages.json
└── pt_BR/messages.json

  ├─ runtime  → chrome.i18n.getMessage() in your popup, options page,
  │            content scripts. Read by the browser, on the user's machine.
  │
  └─ listing  → Partner Center resolves __MSG_extensionName__ and
               __MSG_extensionDescription__ to decide which listing
               languages exist. Read once, at upload time.`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                This is unusual. On Chrome and Firefox the listing and the package are largely
                separate concerns &mdash; see{" "}
                <Link
                  href="/guides/store-listing-vs-in-extension-i18n"
                  className="text-primary hover:underline"
                >
                  store listing vs in-extension i18n
                </Link>{" "}
                for how that division normally works, and{" "}
                <Link
                  href="/guides/firefox-amo-listing-localization"
                  className="text-primary hover:underline"
                >
                  localizing your Firefox AMO listing
                </Link>{" "}
                for Mozilla&rsquo;s take. On Edge they are wired together, so a change to your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                tree can silently change which store languages you have.
              </p>
              <Callout type="info">
                Practical consequence: deleting a locale folder to slim down a package removes a
                store listing language. Adding one adds a language &mdash; along with an obligation
                to write a 250+ character description and supply a logo for it. Locale folders are
                not free on Edge. For the placeholder mechanics themselves, see{" "}
                <Link href="/guides/msg-key-manifest-json" className="text-primary hover:underline">
                  __MSG_ keys in manifest.json
                </Link>
                ; if you also publish to Chrome, the{" "}
                <Link
                  href="/guides/chrome-listing-automation"
                  className="text-primary hover:underline"
                >
                  CWS listing automation script
                </Link>{" "}
                handles the equivalent per-language grind there.
              </Callout>
            </section>

            {/* FAQ */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Frequently asked questions</h2>
              <div className="space-y-4">
                {FAQS.map((faq, i) => (
                  <div key={i} className="border border-border rounded-lg p-4">
                    <p className="font-semibold text-sm mb-2">{faq.question}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                The _locales tree Partner Center is looking for
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack takes your{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                and returns a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                in 52 locales, every folder name a valid Chrome locale code &mdash; which is exactly
                what Partner Center scans to discover your listing languages, and what AMO parses on
                upload. Placeholders like{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                and <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$1</code>{" "}
                survive intact. Store-listing copy is handled separately, with character limits
                enforced on the output. Pay once, no account, no subscription.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate your messages.json into 52 locales &rarr;
              </Link>
            </section>

            {/* Back to guides */}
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

// --- Small components ---

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="bg-muted/50 border border-border rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed text-foreground">
      <code>{children}</code>
    </pre>
  );
}

function Quote({ children }: { children: React.ReactNode }) {
  return (
    <blockquote className="border-l-2 border-primary/50 pl-4 text-muted-foreground italic">
      {children}
    </blockquote>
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

function ListItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="text-muted-foreground mt-1 shrink-0">&bull;</span>
      <span>{children}</span>
    </li>
  );
}

function CheckCard({ n, title, body }: { n: number; title: string; body: React.ReactNode }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs font-bold shrink-0">
          {n}
        </span>
        <p className="font-semibold text-sm">{title}</p>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}

function TierCard({
  tier,
  items,
  tone,
}: {
  tier: string;
  items: string[];
  tone: "strict" | "loose";
}) {
  return (
    <div
      className={`border rounded-lg p-4 ${
        tone === "strict"
          ? "border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20"
          : "border-border bg-card"
      }`}
    >
      <p className="font-semibold text-sm mb-2">{tier}</p>
      <div className="flex flex-wrap gap-2">
        {items.map(item => (
          <code
            key={item}
            className="text-xs font-mono bg-background/70 border border-border px-2 py-0.5 rounded"
          >
            {item}
          </code>
        ))}
      </div>
    </div>
  );
}

const ASSETS = [
  {
    asset: "Extension logo",
    required: "Each language",
    size: "1:1 · 300×300 recommended · 128×128 min",
  },
  { asset: "Small promotional tile", required: "Optional", size: "440×280" },
  { asset: "Large promotional tile", required: "Optional", size: "1400×560 (PNG)" },
  { asset: "Screenshots", required: "Optional · max 6", size: "640×480 or 1280×800" },
  { asset: "YouTube video URL", required: "Optional", size: "—" },
];

const MARKETS_VS_LANGUAGES = [
  {
    aspect: "Set on",
    markets: "Availability page",
    languages: "Store listings page",
  },
  {
    aspect: "Controls",
    markets: "Where the extension can be installed",
    languages: "Which translations of the listing text exist",
  },
  {
    aspect: "Default",
    markets: "All markets, including future ones",
    languages: "Whatever the package's __MSG_ references resolve to",
  },
  {
    aspect: "Changing it",
    markets: "Change markets button",
    languages: "Repackage, or Add a language dropdown",
  },
  {
    aspect: "Getting it wrong",
    markets: "Users cannot install",
    languages: "Users install, then read English",
  },
];
