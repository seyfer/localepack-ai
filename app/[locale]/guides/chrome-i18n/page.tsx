import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/chrome-i18n" as const;
const TITLE = "chrome.i18n: the complete API reference";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: TITLE,
    description:
      "All four chrome.i18n methods with exact return types: which are synchronous, which return promises, and what getMessage() returns when it fails.",
    alternates,
    openGraph: {
      title: TITLE,
      description:
        "Every chrome.i18n method, its exact return type, and its documented failure modes — plus how browser.i18n differs in Firefox and Safari.",
      ...openGraphHref,
      type: "article",
    },
  };
}

const FAQS = [
  {
    question: "Is chrome.i18n.getMessage() synchronous or asynchronous?",
    answer:
      "Synchronous. It returns a string directly, not a promise, so you can call it inline in a render function with no await and no callback. This is unusual for extension APIs — getAcceptLanguages() and detectLanguage() in the same namespace are both promise-based.",
  },
  {
    question: "What does chrome.i18n.getMessage() return if the key does not exist?",
    answer:
      "An empty string. The Chrome documentation states: 'If the message is missing, this method returns an empty string ('').' It does not throw and it does not return the key name, so a typo produces a blank label with no console error.",
  },
  {
    question: "When does chrome.i18n.getMessage() return undefined?",
    answer:
      "In two documented cases: when messageName is not a string, and when you pass more than 9 substitutions. Both are distinct from the missing-key case, which returns an empty string instead. If you are seeing undefined rather than '', check the type of your key and the length of your substitutions array.",
  },
  {
    question: "What is the difference between getUILanguage() and getAcceptLanguages()?",
    answer:
      "getUILanguage() returns the browser's own UI language as a synchronous string — the language Chrome's menus are displayed in, and the one that decides which _locales folder your extension loads. getAcceptLanguages() is asynchronous and resolves to the user's ordered list of accepted languages, which is a preference list for content rather than for the browser chrome.",
  },
  {
    question: "Is browser.i18n the same as chrome.i18n?",
    answer:
      "It is the same API under a different namespace. Firefox exposes it as browser.i18n and also accepts chrome.i18n; Safari web extensions use browser.i18n with chrome.i18n available as an alias. Chrome itself only provides chrome.i18n natively, so cross-browser code either writes chrome.i18n everywhere or loads webextension-polyfill to get a browser object in Chrome.",
  },
  {
    question: "What happens if I use a locale code chrome.i18n does not support?",
    answer:
      "Nothing visible. The Chrome documentation states: 'If you use an unsupported locale, Google Chrome ignores it.' The folder is skipped, no error is raised, and users fall through to your default_locale — which looks identical to a working extension unless you specifically test that locale.",
  },
];

export default async function ChromeI18n({ params }: { params: Promise<{ locale: string }> }) {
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
  const faqSchema = generateFaqSchema(FAQS);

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
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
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
            <span className="text-foreground">chrome.i18n</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-08-08" className="text-sm text-muted-foreground block mb-4">
              August 8, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{TITLE}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">chrome.i18n</code>{" "}
              has four methods. Two are synchronous and two return promises, which is the single
              most common source of confusion when using it. This page documents each one — its
              signature, its exact return type, and what it does when it fails — so you can stop
              guessing which calls need an{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">await</code>.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 — the centrepiece */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">The whole API at a glance</h2>
              <p className="text-muted-foreground mb-4">
                The entire surface is four methods. Read the middle column first: it is the part
                that trips people up.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-3 py-3 font-semibold">Method</th>
                      <th className="text-left px-3 py-3 font-semibold">Timing</th>
                      <th className="text-left px-3 py-3 font-semibold">Returns</th>
                    </tr>
                  </thead>
                  <tbody>
                    {API_TABLE.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-3 py-3 font-mono text-xs align-top">{row.method}</td>
                        <td
                          className={`px-3 py-3 text-xs align-top font-medium ${row.sync ? "text-green-700 dark:text-green-400" : "text-blue-700 dark:text-blue-400"}`}
                        >
                          {row.timing}
                        </td>
                        <td className="px-3 py-3 font-mono text-xs text-muted-foreground align-top">
                          {row.returns}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Callout type="info">
                The split is not arbitrary. The two synchronous methods read values Chrome already
                has resolved when your extension starts — the message catalogue and the UI language.
                The two asynchronous ones do work: reading a user preference list, and running
                language detection over text you supply.
              </Callout>
              <p className="text-muted-foreground mt-4">
                Everything below expands on one row of that table.
              </p>
            </section>

            {/* Section 2 — prerequisites */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Prerequisites, briefly</h2>
              <p className="text-muted-foreground mb-4">
                Three of the four methods work with no setup at all.{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  getMessage()
                </code>{" "}
                is the exception: it needs message catalogues on disk and a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                in the manifest.
              </p>
              <CodeBlock>{`my-extension/
├── manifest.json          "default_locale": "en"
└── _locales/
    ├── en/
    │   └── messages.json  ← the default_locale catalogue
    └── de/
        └── messages.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Those two pieces are a matched set — declare one without the other and Chrome
                refuses to load the extension. We cover the rules and the exact error strings in{" "}
                <Link
                  href="/guides/default-locale-rules-and-errors"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  default_locale: rules and common errors
                </Link>
                , and the directory layout in{" "}
                <Link
                  href="/guides/chrome-extension-i18n-locales-structure"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  the _locales structure guide
                </Link>
                . The rest of this page assumes both are in place.
              </p>
            </section>

            {/* Section 3 — getMessage */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">getMessage()</h2>
              <p className="text-muted-foreground mb-4">
                The method you will call thousands of times. It is{" "}
                <strong className="text-foreground">synchronous</strong> and returns a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">string</code>.
                There is no promise, no callback, and no loading state — Chrome resolves the
                catalogue before your code runs.
              </p>
              <CodeBlock>{`chrome.i18n.getMessage(messageName, substitutions?)  // → string

// Simple lookup
chrome.i18n.getMessage("appName")
// → "Tab Sorter"

// One substitution
chrome.i18n.getMessage("greeting", ["Ada"])
// → "Hello, Ada!"

// Several substitutions, in order
chrome.i18n.getMessage("summary", ["Ada", "12"])
// → "Ada, you have 12 tabs open."

// A single substitution may be passed as a bare string
chrome.i18n.getMessage("greeting", "Ada")`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Because it is synchronous, it composes directly into templates and JSX with no
                ceremony:
              </p>
              <CodeBlock>{`// No await, no useEffect, no loading branch
document.title = chrome.i18n.getMessage("appName")

// React
<h1>{chrome.i18n.getMessage("appName")}</h1>`}</CodeBlock>

              <h3 className="text-lg font-semibold tracking-tight mt-8 mb-3">
                Substitutions and $1–$9
              </h3>
              <p className="text-muted-foreground mb-4">
                The second argument fills numbered slots in the message string. The values are
                positional:{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$1</code> is the
                first array element,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$2</code> the
                second, up to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$9</code>.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">
                The recommended form uses a named{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  placeholders
                </code>{" "}
                block:
              </p>
              <CodeBlock>{`// _locales/en/messages.json
{
  "summary": {
    "message": "$USER$, you have $COUNT$ tabs open.",
    "description": "Shown at the top of the popup",
    "placeholders": {
      "user": {
        "content": "$1",
        "example": "Ada"
      },
      "count": {
        "content": "$2",
        "example": "12"
      }
    }
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The named form is worth the extra lines. Translators see{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$USER$</code>{" "}
                rather than{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$1</code>, so
                they know what the value is, and the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">example</code>{" "}
                field tells them what it looks like. Crucially, it also lets them reorder the
                placeholders — many languages will not put the name first — without ever touching
                the numbered indices, which stay bound to your argument order.
              </p>
              <Callout type="info">
                Nine is a hard ceiling, and it is enforced by the return value rather than by an
                error. Passing a tenth substitution makes the call return{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">undefined</code>
                . If you need more than nine dynamic values in one string, the string is doing too
                much — split it.
              </Callout>

              <h3 className="text-lg font-semibold tracking-tight mt-8 mb-3">
                The two documented failure returns
              </h3>
              <p className="text-muted-foreground mb-4">
                This is the part competitors leave out, and it is the part that costs debugging
                time.{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  getMessage()
                </code>{" "}
                does not throw. It fails by returning a value, and the two failure values mean
                different things.
              </p>
              <div className="space-y-3">
                <ReturnCard
                  value='""'
                  when="The message is missing"
                  detail={
                    <>
                      Verbatim from the Chrome documentation:{" "}
                      <em>
                        &ldquo;If the message is missing, this method returns an empty string
                        (&lsquo;&rsquo;).&rdquo;
                      </em>{" "}
                      The key does not exist in the resolved catalogue — a typo, a key that never
                      made it into the default locale, or catalogues that were never copied into the
                      build output.
                    </>
                  }
                />
                <ReturnCard
                  value="undefined"
                  when="messageName is not a string, or there are more than 9 substitutions"
                  detail={
                    <>
                      A different failure entirely: the call itself was malformed. Passing a number,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">null</code>,
                      or an object where a key was expected lands here, as does a substitutions
                      array with ten or more entries.
                    </>
                  }
                />
              </div>
              <p className="text-muted-foreground mt-4">
                Telling them apart is the fastest way to narrow a bug. An empty string means{" "}
                <em>look at your catalogues</em>; an{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">undefined</code>{" "}
                means <em>look at your call site</em>. The empty-string case has its own dedicated
                walkthrough in{" "}
                <Link
                  href="/guides/chrome-i18n-getmessage-returns-empty"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  chrome.i18n.getMessage() returns an empty string
                </Link>
                .
              </p>
              <ErrorBlock>
                {`> chrome.i18n.getMessage("appNmae")     // typo in the key
< ""

> chrome.i18n.getMessage(42)             // not a string
< undefined`}
              </ErrorBlock>
              <Callout type="warning">
                Neither failure logs anything. In a popup with twenty labels, one bad key renders as
                one blank element in an otherwise correct UI, and nothing in the console points at
                it. Validate your catalogues in CI rather than hoping to notice at runtime — see{" "}
                <Link
                  href="/guides/validate-messages-json"
                  className="underline underline-offset-4"
                >
                  validating messages.json
                </Link>
                .
              </Callout>
            </section>

            {/* Section 4 — getUILanguage vs getAcceptLanguages */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                getUILanguage() vs getAcceptLanguages()
              </h2>
              <p className="text-muted-foreground mb-4">
                These two look interchangeable and are not. They answer different questions, have
                different return types, and one of them is asynchronous.
              </p>
              <CodeBlock>{`chrome.i18n.getUILanguage()      // → string          (synchronous)
chrome.i18n.getAcceptLanguages() // → Promise<LanguageCode[]>  (asynchronous)`}</CodeBlock>
              <div className="space-y-3 mt-4">
                <MethodCard
                  name="getUILanguage()"
                  question="What language is the browser itself in?"
                  detail="Returns the browser's UI language as a plain string, synchronously. This is the value that decides which _locales folder your extension actually loads, so it is the right choice whenever you need to reason about, log, or display the locale your own strings came from."
                />
                <MethodCard
                  name="getAcceptLanguages()"
                  question="What languages has the user said they can read?"
                  detail="Returns a promise resolving to the user's ordered list of accepted languages — the same preference list the browser sends when requesting web content. Use it when you are choosing content for the user rather than chrome for the browser: which language to fetch an article in, or which of several available translations to offer first."
                />
              </div>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                Because one is a promise, the calling code differs:
              </p>
              <CodeBlock>{`// Synchronous — use the value immediately
const ui = chrome.i18n.getUILanguage()
console.log("Extension strings are coming from:", ui)

// Asynchronous — await it
const accepted = await chrome.i18n.getAcceptLanguages()
console.log("User reads:", accepted)   // e.g. ["en-US", "en", "de"]`}</CodeBlock>
              <Callout type="warning">
                The two can disagree, and that is normal rather than a bug. Someone running Chrome
                in English while reading mostly German will report an English UI language and a list
                with German high in it. If you pick your extension&rsquo;s strings from the
                accept-languages list, you will show German text inside an English-looking browser —
                which is exactly what{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  getUILanguage()
                </code>{" "}
                exists to prevent.
              </Callout>
              <p className="text-muted-foreground mt-4">
                One practical note on formats: locale identifiers you get back from the browser are
                not necessarily spelled the way{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folders are. Chrome folder names use underscores and a fixed accepted list, so do
                not feed a value straight from these methods into a path without checking it against{" "}
                <Link
                  href="/guides/chrome-extension-locale-codes"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  the supported locale codes
                </Link>
                .
              </p>
            </section>

            {/* Section 5 — detectLanguage */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">detectLanguage()</h2>
              <p className="text-muted-foreground mb-4">
                The odd one out. It has nothing to do with your extension&rsquo;s own localization —
                it tells you what language a piece of <em>arbitrary text</em> appears to be written
                in.
              </p>
              <CodeBlock>{`chrome.i18n.detectLanguage(text)   // → Promise<object>  (asynchronous)

const result = await chrome.i18n.detectLanguage(
  "Der Text, dessen Sprache erkannt werden soll."
)`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                It is asynchronous and resolves to an object describing the detected languages.
                Consult the official{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n
                </code>{" "}
                reference for that object&rsquo;s exact fields before depending on its shape —
                detection results include confidence information, and treating a low-confidence
                guess as fact is how this API produces bad user experiences.
              </p>
              <div className="space-y-3 mt-4">
                <UseCaseRow
                  good="Deciding whether to offer a translation of page content a content script has read"
                  bad="Deciding which language to render your own popup in"
                />
                <UseCaseRow
                  good="Tagging user-submitted notes or clippings by language"
                  bad="Choosing which _locales folder to load"
                />
              </div>
              <p className="text-muted-foreground mt-4">
                For the second column, the answer is always{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  getUILanguage()
                </code>{" "}
                — or, better, nothing at all, because Chrome already picked the catalogue for you
                before{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  getMessage()
                </code>{" "}
                ran.
              </p>
            </section>

            {/* Section 6 — namespaces */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                browser.i18n vs chrome.i18n
              </h2>
              <p className="text-muted-foreground mb-4">
                Same API, different namespace. Which one exists depends on the browser your code is
                running in, not on what the API does.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Browser</th>
                      <th className="text-left px-4 py-3 font-semibold">Namespace</th>
                    </tr>
                  </thead>
                  <tbody>
                    {NAMESPACE_TABLE.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 align-top font-medium">{row.browser}</td>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground align-top">
                          {row.namespace}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4">
                Because Firefox and Safari both accept{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n
                </code>{" "}
                while Chrome does not provide{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">browser</code>,
                the simplest portable choice is to write{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n
                </code>{" "}
                everywhere and ship the same code to all three stores.
              </p>
              <p className="text-muted-foreground mt-4">
                If you prefer the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">browser</code>{" "}
                namespace — usually because the rest of your extension uses promise-based
                WebExtension APIs — load Mozilla&rsquo;s{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  webextension-polyfill
                </code>
                , which provides a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">browser</code>{" "}
                object in Chrome:
              </p>
              <CodeBlock>{`import browser from 'webextension-polyfill'

// Works identically in Chrome, Firefox and Safari
browser.i18n.getMessage("appName")`}</CodeBlock>
              <Callout type="info">
                The polyfill converts callback-style APIs to promises. That does not change{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  getMessage()
                </code>{" "}
                or{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  getUILanguage()
                </code>
                , which are synchronous in every namespace and stay that way. Do not add an{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">await</code> in
                front of them expecting the polyfill to have made them async — you will get a
                promise wrapping a string only where the underlying API already returned one.
              </Callout>
              <p className="text-muted-foreground mt-4">
                The catalogue format is identical across all three browsers, so the same{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                tree ships everywhere. Store-level differences are covered in the{" "}
                <Link
                  href="/guides/firefox-webextensions-i18n-messages-json"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  Firefox
                </Link>{" "}
                and{" "}
                <Link
                  href="/guides/safari-web-extensions-localization"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  Safari
                </Link>{" "}
                guides.
              </p>
            </section>

            {/* Section 7 — unsupported locales */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Unsupported locales fail silently
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome accepts a fixed list of locale codes for{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder names. What happens to a code outside that list is stated plainly in the
                documentation:
              </p>
              <blockquote className="border-l-2 border-border pl-4 italic text-muted-foreground">
                &ldquo;If you use an unsupported locale, Google Chrome ignores it.&rdquo;
              </blockquote>
              <p className="text-muted-foreground mt-4">
                Ignores — not rejects. There is no build error, no load error, and no console
                warning. The folder sits in your extension, contributes nothing, and every user who
                should have received it falls through to your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                instead. From the outside this is indistinguishable from a working extension, which
                is why it survives code review and ships.
              </p>
              <div className="space-y-3 mt-4">
                <ComparisonRow
                  wrong="_locales/pt-BR/"
                  right="_locales/pt_BR/"
                  note="Underscore, not hyphen. The hyphenated folder is ignored outright."
                />
                <ComparisonRow
                  wrong="_locales/zh/"
                  right="_locales/zh_CN/ or _locales/zh_TW/"
                  note="Chrome's accepted list names the script variants explicitly."
                />
                <ComparisonRow
                  wrong="_locales/en_CA/"
                  right="_locales/en/"
                  note="Only some regional English variants are on the list. Anything else is ignored."
                />
              </div>
              <p className="text-muted-foreground mt-4">
                The full accepted list — and which of your folders will quietly do nothing — is in{" "}
                <Link
                  href="/guides/chrome-extension-locale-codes"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  Chrome extension locale codes
                </Link>
                .
              </p>
            </section>

            {/* Section 8 — quick reference */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Quick reference</h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Question</th>
                      <th className="text-left px-4 py-3 font-semibold">Answer</th>
                    </tr>
                  </thead>
                  <tbody>
                    {QUICK_REF.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs text-muted-foreground align-top">
                          {row.q}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs align-top">{row.a}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* FAQ */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Frequently asked questions</h2>
              <div className="space-y-5">
                {FAQS.map((faq, i) => (
                  <div key={i}>
                    <h3 className="font-semibold mb-1.5">{faq.question}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">The API is the easy half</h2>
              <p className="text-muted-foreground text-sm mb-4">
                Four methods take an afternoon. Producing catalogues for every locale you want to
                support is the part that stalls. LocalePack takes your source{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                and returns a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                covering 52 locales, every one of them a valid Chrome folder name — so none of them
                are the kind Chrome silently ignores. Placeholders such as{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                and <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$1</code> come
                back untouched. Pay once — no account, no subscription.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate your messages.json into 52 locales →
              </Link>
            </section>

            {/* Back to guides */}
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

function ErrorBlock({ children }: { children: React.ReactNode }) {
  return (
    <pre className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed text-red-800 dark:text-red-300">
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

function ReturnCard({
  value,
  when,
  detail,
}: {
  value: string;
  when: string;
  detail: React.ReactNode;
}) {
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="font-semibold text-sm mb-1">
        <code className="font-mono bg-muted px-1.5 py-0.5 rounded text-xs">{value}</code>
        <span className="text-muted-foreground"> — {when}</span>
      </p>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

function MethodCard({
  name,
  question,
  detail,
}: {
  name: string;
  question: string;
  detail: string;
}) {
  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="font-mono text-sm font-semibold mb-1">{name}</p>
      <p className="text-sm font-medium mb-1.5">{question}</p>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}

function UseCaseRow({ good, bad }: { good: string; bad: string }) {
  return (
    <div className="border border-border rounded-lg p-4 space-y-2">
      <div className="flex gap-2 items-start">
        <span className="text-green-500 text-xs font-bold shrink-0 mt-1">✓</span>
        <span className="text-sm">{good}</span>
      </div>
      <div className="flex gap-2 items-start">
        <span className="text-red-500 text-xs font-bold shrink-0 mt-1">✗</span>
        <span className="text-sm text-muted-foreground">{bad}</span>
      </div>
    </div>
  );
}

function ComparisonRow({ wrong, right, note }: { wrong: string; right: string; note: string }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <div className="flex flex-col sm:flex-row gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-red-500 text-xs font-bold shrink-0">✗</span>
          <code className="text-xs font-mono bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 px-2 py-0.5 rounded">
            {wrong}
          </code>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-green-500 text-xs font-bold shrink-0">✓</span>
          <code className="text-xs font-mono bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded">
            {right}
          </code>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{note}</p>
    </div>
  );
}

const API_TABLE = [
  {
    method: "getMessage(messageName, substitutions?)",
    timing: "Synchronous",
    returns: "string",
    sync: true,
  },
  {
    method: "getUILanguage()",
    timing: "Synchronous",
    returns: "string",
    sync: true,
  },
  {
    method: "getAcceptLanguages()",
    timing: "Asynchronous",
    returns: "Promise<LanguageCode[]>",
    sync: false,
  },
  {
    method: "detectLanguage(text)",
    timing: "Asynchronous",
    returns: "Promise<object>",
    sync: false,
  },
];

const NAMESPACE_TABLE = [
  { browser: "Chrome", namespace: "chrome.i18n" },
  { browser: "Firefox", namespace: "browser.i18n (chrome.i18n also works)" },
  { browser: "Safari", namespace: "browser.i18n (chrome.i18n alias)" },
  { browser: "Any, via polyfill", namespace: "browser.i18n (webextension-polyfill)" },
];

const QUICK_REF = [
  { q: "Which methods need await?", a: "getAcceptLanguages(), detectLanguage()" },
  { q: "Which methods return a plain value?", a: "getMessage(), getUILanguage()" },
  { q: "Key does not exist", a: '"" (empty string)' },
  { q: "messageName is not a string", a: "undefined" },
  { q: "More than 9 substitutions", a: "undefined" },
  { q: "Maximum substitutions per message", a: "9 ($1 through $9)" },
  { q: "Locale code Chrome does not support", a: "Ignored, no error" },
  { q: "Required manifest field for getMessage()", a: "default_locale" },
];
