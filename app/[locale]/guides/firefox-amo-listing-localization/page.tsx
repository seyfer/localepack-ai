import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/firefox-amo-listing-localization" as const;

const TITLE = "Localizing your Firefox AMO listing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: TITLE,
    description:
      "How to localize an add-on listing on addons.mozilla.org: which fields translate, the 250-character summary ceiling, and the per-locale Developer Hub workflow.",
    alternates,
    openGraph: {
      title: TITLE,
      description:
        "Which AMO listing fields you can translate, the 250-character summary ceiling, and how _locales relates to your add-on name.",
      ...openGraphHref,
      type: "article",
    },
  };
}

const FAQS = [
  {
    question: "Can I translate my Firefox add-on listing on AMO?",
    answer:
      "Yes. Mozilla's Extension Workshop states: “You also have the option to localize almost all the text content of your add-on's listing, including its name.” The listing name, summary, description and version details are all localizable, and Mozilla recommends adding a localized listing for each language your add-on supports.",
  },
  {
    question: "Does AMO read my _locales folder for the listing?",
    answer:
      "Partly. Mozilla's open-source addons-server code enumerates every _locales/<code>/messages.json file in the uploaded package and uses it to resolve __MSG_ placeholders in the manifest name and description when the add-on record is first created. It does not populate the long listing description, screenshots or tags — those are entered per locale in the Developer Hub. Mozilla's published developer documentation does not describe this seeding step, so treat the Developer Hub as the source of truth for what actually landed.",
  },
  {
    question: "How do I localize my Firefox add-on name?",
    answer:
      "Put __MSG_extensionName__ in the manifest.json name field, declare default_locale, and provide an extensionName key in each _locales/<code>/messages.json. Firefox resolves the placeholder at runtime, and AMO resolves it from the package when creating the listing. The AMO add-on name field is short — addons-server defines it with a maximum length of 50 characters — so translations that expand past that get truncated.",
  },
  {
    question: "What is the character limit for the AMO add-on summary?",
    answer:
      "Extension Workshop states: “The summary description for your add-on is limited to 250 characters.” The same limit appears in addons-server as the maximum length of the summary field. The full description has no practical limit for authoring purposes — Mozilla writes that “you are not practically limited when it comes to the add-on's description and version details.”",
  },
  {
    question: "Does Mozilla translate my add-on listing for me?",
    answer:
      "No. In a 2018 Mozilla Add-ons blog post Mozilla wrote: “At present, we don't have a way to connect extension developers with the translation community at scale, and Pontoon, Mozilla's tool for localizing products and websites, currently only supports translating the AMO site itself.” That post is from July 2018 and describes a one-off volunteer campaign, not an ongoing service. Translating your listing is your job.",
  },
  {
    question: "Do I need a listing translation for every locale in _locales?",
    answer:
      "No. AMO falls back to your default locale for any language you have not localized, exactly like Firefox falls back to default_locale for missing message keys. Localize the languages where you actually have installs first, then expand. A locale code AMO does not recognise is skipped silently rather than reported as an error.",
  },
];

export default async function FirefoxAmoListingLocalization({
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
            <span className="text-foreground">AMO listing localization</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-08-08" className="text-sm text-muted-foreground block mb-4">
              August 8, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{TITLE}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Your add-on&rsquo;s UI strings and your add-on&rsquo;s{" "}
              <em>store page on addons.mozilla.org</em> are two different translation jobs with two
              different tools. This guide covers the second one: which AMO listing fields you can
              localize, the hard 250-character ceiling on the summary, how{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
              feeds into your listing name, and a workflow that does not fall apart at fifteen
              languages.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Two surfaces, one source of strings
              </h2>
              <p className="text-muted-foreground mb-4">
                Before anything else, be clear about which surface you are translating. They are
                edited in different places and they fail in different ways:
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Surface</th>
                      <th className="text-left px-4 py-3 font-semibold">Lives in</th>
                      <th className="text-left px-4 py-3 font-semibold">Edited via</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SURFACES.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs align-top">{row.surface}</td>
                        <td className="px-4 py-3 text-xs font-mono text-muted-foreground align-top">
                          {row.lives}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground align-top">
                          {row.edited}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4">
                The distinction matters enough that we wrote a separate guide on it &mdash; see{" "}
                <Link
                  href="/guides/store-listing-vs-in-extension-i18n"
                  className="text-primary hover:underline"
                >
                  store listing vs in-extension i18n
                </Link>{" "}
                for the full comparison. The rest of this page is about the listing.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What Mozilla lets you localize
              </h2>
              <p className="text-muted-foreground mb-4">
                Extension Workshop is unambiguous about the scope. From{" "}
                <a
                  href="https://extensionworkshop.com/documentation/develop/create-an-appealing-listing/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Create an appealing listing
                </a>
                :
              </p>
              <Quote>
                You also have the option to localize almost all the text content of your
                add-on&rsquo;s listing, including its name.
              </Quote>
              <p className="text-muted-foreground mt-4 mb-4">And on how far to take it:</p>
              <Quote>
                You will want to add a localized listing for each language your add-on supports.
              </Quote>
              <p className="text-muted-foreground mt-4 mb-4">
                In practice the fields you will be translating are:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <strong>Name</strong> &mdash; the add-on title shown in search results and at the
                  top of the listing.
                </ListItem>
                <ListItem>
                  <strong>Summary</strong> &mdash; the one-paragraph pitch under the name. Hard
                  limit, see below.
                </ListItem>
                <ListItem>
                  <strong>Description</strong> &mdash; the long body copy. Effectively unlimited for
                  authoring purposes.
                </ListItem>
                <ListItem>
                  <strong>Version details / release notes</strong> &mdash; per-version, per-locale.
                </ListItem>
                <ListItem>
                  <strong>Screenshot captions</strong> &mdash; the text attached to each uploaded
                  screenshot.
                </ListItem>
              </ul>
              <Callout type="info">
                Note the hedge in Mozilla&rsquo;s own wording: &ldquo;almost all&rdquo;. Structural
                fields &mdash; the URL slug, the categories, the support email &mdash; are not
                per-locale text. Do not plan a workflow that assumes every field on the page has a
                translation slot.
              </Callout>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The 250-character summary is the real constraint
              </h2>
              <p className="text-muted-foreground mb-4">
                Everything else on an AMO listing gives you room. The summary does not:
              </p>
              <Quote>The summary description for your add-on is limited to 250 characters.</Quote>
              <p className="text-muted-foreground mt-4 mb-4">
                Mozilla contrasts this explicitly with the description:
              </p>
              <Quote>
                While the add-on summary is limited to 250 characters, you are not practically
                limited when it comes to the add-on&rsquo;s description and version details.
              </Quote>
              <p className="text-muted-foreground mt-4 mb-4">
                That asymmetry is what breaks localization workflows. Translated text is usually
                longer than English. The commonly used industry rule of thumb for short marketing
                copy is that German and Russian run roughly 25&ndash;35% longer than the English
                source; it is a planning heuristic, not a guarantee, and individual strings vary a
                lot. Applied to the summary field it works out roughly like this:
              </p>
              <CodeBlock>{`English summary:            248 chars   ← fits, barely
  ↓ translate
German summary:      ~310–335 chars   ← over the 250 limit
Russian summary:     ~310–335 chars   ← over the 250 limit

English summary:            180 chars   ← headroom by design
  ↓ translate
German summary:      ~225–245 chars   ← still fits`}</CodeBlock>
              <Callout type="warning">
                Write the English summary to about <strong>180 characters</strong>, not 250. A
                summary that fills the English budget exactly guarantees that a translator has to
                either cut meaning or blow the limit in every expanding language &mdash; and they
                will hit that wall silently, in a field you are not looking at.
              </Callout>
              <p className="text-muted-foreground mt-4">
                If you are generating translations programmatically, enforce the ceiling on the
                output rather than trusting it. A 251-character summary is not a subtle degradation;
                it is a field you cannot save.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How __MSG_ in the manifest reaches your AMO name
              </h2>
              <p className="text-muted-foreground mb-4">
                The add-on name is the one listing field with a direct wire back into your extension
                package. You localize it the same way you localize any manifest string &mdash; with
                a <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">__MSG_</code>{" "}
                placeholder resolved from{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>.
                MDN&rsquo;s WebExtensions internationalization guide gives the pattern:
              </p>
              <CodeBlock>{`// manifest.json
{
  "manifest_version": 3,
  "name": "__MSG_extensionName__",
  "description": "__MSG_extensionDescription__",
  "default_locale": "en"
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                with the values living one per locale:
              </p>
              <CodeBlock>{`// _locales/de/messages.json
{
  "extensionName": {
    "message": "Tab-Manager",
    "description": "Name shown in the browser and on AMO"
  },
  "extensionDescription": {
    "message": "Gruppiert offene Tabs automatisch nach Domain.",
    "description": "Short manifest description"
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                MDN documents the placeholder syntax precisely &mdash; two underscores, the literal
                string <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">MSG</code>
                , one underscore, the message name, two underscores &mdash; and states that{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                &ldquo;specifies a default locale to use if the extension doesn&rsquo;t include a
                localized string for the browser&rsquo;s current locale.&rdquo; Our{" "}
                <Link href="/guides/msg-key-manifest-json" className="text-primary hover:underline">
                  __MSG_ keys in manifest.json
                </Link>{" "}
                guide covers the placeholder mechanics in depth, and{" "}
                <Link
                  href="/guides/firefox-webextensions-i18n-messages-json"
                  className="text-primary hover:underline"
                >
                  Firefox WebExtensions i18n and messages.json
                </Link>{" "}
                covers the runtime side.
              </p>
              <Callout type="info">
                Firefox resolves the placeholder in the browser UI. AMO resolves it separately, on
                the server, when it ingests your package &mdash; the next section explains what that
                actually does and, more importantly, what it does not do.
              </Callout>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Does AMO auto-detect locales from _locales?
              </h2>
              <p className="text-muted-foreground mb-4">
                Mozilla&rsquo;s published developer documentation does not answer this, so we read
                the source. AMO runs on{" "}
                <a
                  href="https://github.com/mozilla/addons-server"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  addons-server
                </a>
                , which is open source. As of 8 August 2026, the code on{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">master</code>{" "}
                does the following when an upload creates a new add-on record:
              </p>
              <div className="space-y-3">
                <StepCard
                  number={1}
                  title="Enumerates your locale folders"
                  body={
                    <>
                      It collects every path matching{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales/&lt;code&gt;/messages.json
                      </code>{" "}
                      inside the package and parses each one. A file that is not valid JSON is
                      skipped without an error.
                    </>
                  }
                />
                <StepCard
                  number={2}
                  title="Normalises and filters the locale codes"
                  body={
                    <>
                      Each folder name is run through a language-matching function. Underscores
                      become hyphens (
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_BR</code>{" "}
                      &rarr;{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt-BR</code>
                      ), and a short list of bare language codes is expanded to a regional one.
                      Codes AMO does not recognise are dropped &mdash; silently.
                    </>
                  }
                />
                <StepCard
                  number={3}
                  title="Resolves __MSG_ for three fields"
                  body={
                    <>
                      For each surviving locale it resolves the manifest placeholders into
                      translations of the add-on <strong>name</strong>, <strong>summary</strong>{" "}
                      (which comes from the manifest{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        description
                      </code>{" "}
                      field) and <strong>homepage</strong>, truncating each to that field&rsquo;s
                      maximum length.
                    </>
                  }
                />
              </div>
              <p className="text-muted-foreground mt-4 mb-4">
                The bare-code expansions in that second step are worth knowing, because a Chrome{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                tree is full of bare codes:
              </p>
              <CodeBlock>{`_locales folder  →  AMO locale
  en             →  en-US
  es             →  es-ES
  pt             →  pt-PT
  sv             →  sv-SE
  zh             →  zh-CN
  ga             →  ga-IE
  pt_BR          →  pt-BR   (underscore → hyphen)
  zh_TW          →  zh-TW   (underscore → hyphen)`}</CodeBlock>
              <Callout type="warning">
                <strong>What we could not verify:</strong> the exact set of locale codes AMO accepts
                in production. The addons-server repository defines a broad default list and a
                narrower production list, and a comment in the source says the value is
                &ldquo;overriden in prod (&amp; stage) settings&rdquo; &mdash; and those settings
                are not public. So a folder in your{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                tree may or may not survive the filter. Do not assume; upload, then check which
                locales actually appear in the Developer Hub.
              </Callout>
              <p className="text-muted-foreground mt-4">
                Two things this seeding step does <em>not</em> do, and both matter. It does not fill
                in your long listing description, screenshots, screenshot captions or tags &mdash;
                those are listing-only content that never existed in your package. And it runs on
                the code path that creates the add-on record, so it is not a substitute for
                maintaining your listing text afterwards. Once the listing exists, the Developer Hub
                is authoritative.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The per-locale Developer Hub workflow
              </h2>
              <p className="text-muted-foreground mb-4">
                Mozilla does not publish step-by-step instructions for adding a localized listing,
                and AMO&rsquo;s Developer Hub UI has changed over the years, so we are not going to
                invent button labels for you. What we can describe is the shape of the form and the
                rules it enforces, both of which are visible in addons-server.
              </p>
              <p className="text-muted-foreground mb-4">
                The listing edit form &mdash; the one Mozilla calls the Describe step &mdash;
                declares <strong>name</strong>, <strong>summary</strong> and{" "}
                <strong>description</strong> as translatable fields. Translatable fields render a
                per-locale editor rather than a single text box: you pick a locale and enter the
                value for that locale, and the stored value is a map from locale code to string, not
                one string. Slug, support URL and support email are plain single-value fields on the
                same form.
              </p>
              <p className="text-muted-foreground mb-4">
                The one hard rule the form enforces is about your default locale. If you try to
                change it, AMO checks that the three core fields already exist in the new locale and
                refuses otherwise, with this message:
              </p>
              <ErrorBlock>
                Before changing your default locale you must have a name, summary, and description
                in that locale. You are missing &lsquo;description&rsquo;.
              </ErrorBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                Which is a good rule, and a good reminder of the underlying model: your listing has
                one default locale that everything falls back to, and any number of overriding
                locales layered on top. Missing a locale is not an error state. It just means users
                in that language read your default-locale copy &mdash; the same fallback behaviour
                you already rely on for{" "}
                <Link
                  href="/guides/default-locale-rules-and-errors"
                  className="text-primary hover:underline"
                >
                  default_locale in the manifest
                </Link>
                .
              </p>
              <p className="text-muted-foreground mb-4">
                The field lengths defined in addons-server as of 8 August 2026:
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Field</th>
                      <th className="text-left px-4 py-3 font-semibold">Max length</th>
                      <th className="text-left px-4 py-3 font-semibold">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AMO_FIELDS.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs font-mono align-top">{row.field}</td>
                        <td className="px-4 py-3 text-xs font-mono align-top">{row.max}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground align-top">
                          {row.notes}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4 text-sm">
                Only the 250-character summary limit is stated in Mozilla&rsquo;s developer
                documentation. The other two are read from the addons-server model definitions and
                could change without a docs update &mdash; treat them as working budgets, not
                contract.
              </p>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Mozilla does not translate your listing for you
              </h2>
              <p className="text-muted-foreground mb-4">
                This surprises people, because Firefox itself is one of the most thoroughly
                localized pieces of software on the planet and Mozilla runs a translation platform
                called Pontoon. None of that reaches your add-on. From the Mozilla Add-ons Community
                Blog,{" "}
                <a
                  href="https://blog.mozilla.org/addons/2018/07/16/no-longer-lost-in-translation/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  &ldquo;No longer lost in translation&rdquo;
                </a>
                , published <strong>16 July 2018</strong>:
              </p>
              <Quote>
                At present, we don&rsquo;t have a way to connect extension developers with the
                translation community at scale, and Pontoon, Mozilla&rsquo;s tool for localizing
                products and websites, currently only supports translating the AMO site itself.
              </Quote>
              <p className="text-muted-foreground mt-4 mb-4">
                That post describes a one-off volunteer campaign: more than 100 multilingual
                Mozillians submitted over 140,000 translated words through Crowdin, covering 9
                extensions in 7 languages. Impressive, and also the shape of the problem &mdash; a
                campaign, run once, for nine extensions.
              </p>
              <Callout type="warning">
                <strong>Read that quote with its date attached.</strong> It is from 2018. We are not
                claiming it is Mozilla&rsquo;s current position on Pontoon or on developer
                translation tooling &mdash; only that this is what Mozilla stated publicly at the
                time, and that we found no published replacement pipeline. Check current Mozilla
                communications before relying on it either way. The practical takeaway is unchanged:
                plan to source your listing translations yourself.
              </Callout>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">A workflow that scales</h2>
              <p className="text-muted-foreground mb-4">
                The failure mode is not translation quality. It is that listing copy lives in a web
                form, drifts out of sync with the copy in your repository, and nobody can tell you
                what the current Polish summary says without logging in. Keep the source of truth in
                version control:
              </p>
              <div className="space-y-3">
                <StepCard
                  number={1}
                  title="Put listing copy in your repo, next to your UI strings"
                  body={
                    <>
                      Add{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        listingName
                      </code>
                      ,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        listingSummary
                      </code>{" "}
                      and{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        listingDescription
                      </code>{" "}
                      keys to your English{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>
                      . They are never read at runtime &mdash; they are there so the copy is
                      reviewable, diffable and translatable by the same pipeline as everything else.
                    </>
                  }
                />
                <StepCard
                  number={2}
                  title="Budget the English summary at ~180 characters"
                  body="Leave 25–35% headroom before you translate. This is the single highest-leverage decision in the whole workflow, and it costs nothing if you make it first."
                />
                <StepCard
                  number={3}
                  title="Translate the whole file in one pass"
                  body={
                    <>
                      UI strings and listing strings go together, so a locale is never half-shipped.
                      Enforce the 250-character ceiling on the translated{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        listingSummary
                      </code>{" "}
                      before it ever reaches the Developer Hub.
                    </>
                  }
                />
                <StepCard
                  number={4}
                  title="Ship the package first, then fill the listing"
                  body={
                    <>
                      Upload the package so AMO ingests your{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales
                      </code>{" "}
                      tree, then check which locales appeared. That list &mdash; not your folder
                      list &mdash; is the set you need to fill in by hand.
                    </>
                  }
                />
                <StepCard
                  number={5}
                  title="Localize in install-count order"
                  body="Do not start at 40 languages. Localize the five where you have real installs, watch conversion, and expand from there. Untranslated locales fall back to your default locale, so partial coverage is a legitimate steady state."
                />
              </div>
              <p className="text-muted-foreground mt-4">
                Chrome Web Store has the same per-language listing problem and the same lack of bulk
                upload; if you also ship to Chrome, the{" "}
                <Link
                  href="/guides/chrome-listing-automation"
                  className="text-primary hover:underline"
                >
                  console script for automating CWS listing translations
                </Link>{" "}
                removes most of the copy-paste there. Edge is a different story again &mdash; its
                Partner Center reads your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder to decide which listing languages even exist, which produces a memorable
                failure mode covered in{" "}
                <Link
                  href="/guides/edge-addons-listing-localization"
                  className="text-primary hover:underline"
                >
                  localizing your Edge Add-ons listing
                </Link>
                .
              </p>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Locale codes: one tree, three stores
              </h2>
              <p className="text-muted-foreground mb-4">
                A single{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder feeds Chrome, Firefox and Edge, but the three do not agree on how to spell a
                locale. Chrome&rsquo;s folder convention uses underscores (
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt_BR</code>);
                AMO normalises to hyphens internally (
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt-BR</code>);
                the Chrome Web Store dashboard has its own quirks, including{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">iw</code> for
                Hebrew.
              </p>
              <p className="text-muted-foreground mb-4">
                The rule that keeps this manageable:{" "}
                <strong>name your folders the Chrome way</strong>. Underscores, exact casing, codes
                from Chrome&rsquo;s supported list. That tree loads in Firefox, loads in Chrome, and
                is what Edge&rsquo;s Partner Center scans. The stores normalise inbound; none of
                them will fix a folder name that was invalid to begin with. See{" "}
                <Link
                  href="/guides/chrome-extension-locale-codes"
                  className="text-primary hover:underline"
                >
                  Chrome extension locale codes
                </Link>{" "}
                for the full list and the codes that look right but are not.
              </p>
              <Callout type="info">
                An unrecognised folder name is the quietest bug in this whole area. Chrome ignores
                unsupported locales rather than erroring; AMO drops them during package parsing.
                Nothing tells you that{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">pt-BR</code>{" "}
                (with a hyphen) shipped as a folder nobody will ever read.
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
                One _locales tree, every store reads it
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack takes your{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                and returns a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                in 52 locales, every folder name a valid Chrome locale code &mdash; which is exactly
                what AMO parses on upload and what Edge&rsquo;s Partner Center scans to discover
                listing languages. Placeholders like{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                and <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$1</code> are
                preserved. Store-listing copy is handled separately, with the character limits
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

function ErrorBlock({ children }: { children: React.ReactNode }) {
  return (
    <pre className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed text-red-800 dark:text-red-300 whitespace-pre-wrap">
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
        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0">
          {number}
        </span>
        <p className="font-semibold text-sm">{title}</p>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}

const SURFACES = [
  {
    surface: "Add-on UI strings",
    lives: "_locales/<code>/messages.json",
    edited: "Your repository, shipped inside the package",
  },
  {
    surface: "Add-on name",
    lives: "manifest.json + _locales",
    edited: "Both — resolved by Firefox and read by AMO",
  },
  {
    surface: "Listing summary + description",
    lives: "AMO database",
    edited: "Developer Hub, one value per locale",
  },
  {
    surface: "Screenshots + captions",
    lives: "AMO database",
    edited: "Developer Hub, uploaded per listing",
  },
  {
    surface: "Version release notes",
    lives: "AMO database",
    edited: "Developer Hub, per version per locale",
  },
];

const AMO_FIELDS = [
  {
    field: "name",
    max: "50",
    notes:
      "From addons-server model. Short — most non-English names need shortening, not translating.",
  },
  {
    field: "summary",
    max: "250",
    notes: "Documented by Mozilla. Budget ~180 in English to leave room for expansion.",
  },
  {
    field: "description",
    max: "15,000",
    notes: "From addons-server model. Mozilla describes it as not practically limited.",
  },
];
