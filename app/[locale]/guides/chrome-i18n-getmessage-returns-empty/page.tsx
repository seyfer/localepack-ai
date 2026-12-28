import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/chrome-i18n-getmessage-returns-empty" as const;

const TITLE = "chrome.i18n.getMessage() returns empty";
const HEADLINE = "chrome.i18n.getMessage() returns an empty string";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: TITLE,
    description:
      "chrome.i18n.getMessage() returns an empty string when a message is missing, and logs nothing. Every cause of the silent empty string, and how to fix each one.",
    alternates,
    openGraph: {
      title: TITLE,
      description:
        "Every cause of a silent empty string from chrome.i18n.getMessage(), how to tell it apart from undefined, and how to confirm each one.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function ChromeI18nGetMessageReturnsEmpty({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: HEADLINE,
    datePublished: "2026-08-08",
    dateModified: "2026-08-08",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    HEADLINE,
    ARTICLE_PATH,
    undefined,
    locale,
  );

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
            <span className="text-foreground">getMessage returns empty</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-08-08" className="text-sm text-muted-foreground block mb-4">
              August 8, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              chrome.i18n.getMessage() returns an empty string
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              The Chrome documentation states it plainly:{" "}
              <em>
                &ldquo;If the message is missing, this method returns an empty string
                (&#39;&#39;).&rdquo;
              </em>{" "}
              No exception is thrown. Nothing is written to the console. Your UI simply renders a
              blank label and you are left guessing. This guide enumerates every distinct cause of
              that empty string, how to confirm each one, and how to fix it.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 — the silence */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Why the failure is silent</h2>
              <p className="text-muted-foreground mb-4">
                <Code>chrome.i18n.getMessage()</Code> is a synchronous function that returns a{" "}
                <Code>string</Code>. It has no error channel — no callback with{" "}
                <Code>chrome.runtime.lastError</Code>, no rejected promise, no thrown exception for
                a missing key. The Chrome reference documents the behaviour in one sentence:
              </p>
              <Callout type="info">
                &ldquo;If the message is missing, this method returns an empty string
                (&#39;&#39;).&rdquo;
              </Callout>
              <p className="text-muted-foreground mt-4">
                That is the entire contract. A typo in a key, a locale folder Chrome refuses to
                recognise, and a catalogue you forgot to reload all produce the identical symptom:{" "}
                <Code>&quot;&quot;</Code>. The only way to tell them apart is to check them one at a
                time, which is what the rest of this page is for.
              </p>
              <Callout type="warning">
                Because the return value is a string, the empty result flows straight into your DOM
                without complaint.{" "}
                <Code>el.textContent = chrome.i18n.getMessage(&quot;save&quot;)</Code> on a missing
                key produces an empty button, not an error. If you want to be told about it, you
                have to check for it yourself.
              </Callout>
            </section>

            {/* Section 2 — "" vs undefined */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                First: is it &quot;&quot; or undefined?
              </h2>
              <p className="text-muted-foreground mb-4">
                These are two different failures with two different causes, and distinguishing them
                immediately halves your search space.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Return value</th>
                      <th className="text-left px-4 py-3 font-semibold">What it means</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="px-4 py-3 font-mono text-xs align-top">&quot;&quot;</td>
                      <td className="px-4 py-3 text-xs align-top text-muted-foreground">
                        The call was well-formed. Chrome looked the message up and did not find a
                        usable value. This is a <strong>catalogue</strong> problem — the key, the
                        value, the locale folder, or the reload.
                      </td>
                    </tr>
                    <tr className="border-b border-border last:border-0 bg-muted/20">
                      <td className="px-4 py-3 font-mono text-xs align-top">undefined</td>
                      <td className="px-4 py-3 text-xs align-top text-muted-foreground">
                        The call itself was rejected. <Code>getMessage()</Code> returns{" "}
                        <Code>undefined</Code> if <Code>messageName</Code> is not a string, or if
                        you passed more than 9 substitutions. This is a <strong>call-site</strong>{" "}
                        problem — the catalogue was never consulted.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4">
                A useful consequence: if you are seeing <Code>undefined</Code>, stop reading the
                sections about <Code>messages.json</Code>. Nothing in your catalogue can produce{" "}
                <Code>undefined</Code>. Jump straight to{" "}
                <a
                  href="#call-site"
                  className="text-foreground underline underline-offset-4 hover:text-primary transition-colors"
                >
                  the call-site section
                </a>
                .
              </p>
              <Callout type="warning">
                Both values are falsy, so <Code>{"getMessage(k) || fallback"}</Code> collapses them
                into one branch and destroys the distinction. When you are debugging, compare with{" "}
                <Code>===</Code> against <Code>&quot;&quot;</Code> and <Code>undefined</Code>{" "}
                separately.
              </Callout>
            </section>

            {/* Section 3 — the snippet */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                A debugging snippet you can paste anywhere
              </h2>
              <p className="text-muted-foreground mb-4">
                Paste this into the DevTools console of whichever context makes the failing call —
                the popup inspector, the options page, the content script&rsquo;s tab, or the
                service worker inspector on <Code>chrome://extensions</Code>. It reports the exact
                return value and separates the two failure classes.
              </p>
              <CodeBlock>{`function debugMessage(key, substitutions) {
  const value = chrome.i18n.getMessage(key, substitutions);

  if (value === undefined) {
    console.error("[i18n] " + key + " -> undefined");
    console.error("  The call was rejected before lookup.");
    console.error("  messageName was not a string, or > 9 substitutions were passed.");
    return value;
  }

  if (value === "") {
    console.warn("[i18n] " + key + ' -> "" (empty string)');
    console.warn("  Chrome resolved the lookup to nothing.");
    console.warn("  UI language:", chrome.i18n.getUILanguage());
    return value;
  }

  console.log("[i18n] " + key + " -> " + JSON.stringify(value));
  return value;
}

debugMessage("appName");
debugMessage("greeting", ["Ada"]);
debugMessage("@@extension_id"); // sanity check: this should never be empty`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The last line is the useful control. <Code>@@extension_id</Code> is one of
                Chrome&rsquo;s predefined messages and does not come from your catalogue. If it
                returns a value but your own keys do not, the i18n subsystem is working and the
                problem is your <Code>messages.json</Code>. If <em>everything</em> is empty,
                including the predefined message, suspect the locale folder or the load state
                instead.
              </p>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                Second snippet — read the catalogue Chrome actually shipped:
              </p>
              <CodeBlock>{`fetch(chrome.runtime.getURL("_locales/en/messages.json"))
  .then(function (r) { return r.json(); })
  .then(function (catalogue) {
    console.log("keys:", Object.keys(catalogue).sort());
    console.log("appName entry:", catalogue.appName);
  })
  .catch(function (e) {
    console.error("could not read the catalogue file:", e);
  });`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                An extension can always fetch its own packaged files, so no{" "}
                <Code>web_accessible_resources</Code> entry is required here. Two caveats: this
                reads the <em>file on disk</em>, not the catalogue Chrome parsed at load time, and
                you must edit the path if your default locale is not <Code>en</Code>. Still, a key
                that is absent from this output is definitively absent from the catalogue, and a{" "}
                <Code>catch</Code> that fires tells you the folder name is wrong.
              </p>
            </section>

            {/* Section 4 — Cause 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Cause 1: the key is not in the default_locale catalogue
              </h2>
              <p className="text-muted-foreground mb-4">
                The ordinary case. Chrome walks the fallback chain — the user&rsquo;s specific
                locale, then its parent language, then <Code>default_locale</Code> — and if the key
                is in none of them, the lookup ends with an empty string.
              </p>
              <CodeBlock>{`_locales/
├── en/
│   └── messages.json      ← default_locale; the key must exist HERE
└── de/
    └── messages.json      ← translations; may be a subset of en`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">Confirm it:</p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  Run the second snippet above and look for the key in the printed list. Do not grep
                  your source tree — grep what was built and loaded.
                </ListItem>
                <ListItem>
                  If you use a build step (a bundler, a framework, a ZIP script), check the
                  <em> output</em> directory. A catalogue that never got copied into{" "}
                  <Code>dist/</Code> is the single most common version of this cause.
                </ListItem>
              </ul>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">Fix:</p>
              <CodeBlock>{`{
  "appName": {
    "message": "My Extension",
    "description": "Shown in the toolbar and the Web Store listing"
  },
  "saveButton": {
    "message": "Save"
  }
}`}</CodeBlock>
              <Callout type="info">
                Add the key to the <Code>default_locale</Code> catalogue first, always. Translated
                catalogues are allowed to be incomplete — Chrome falls back for keys they omit. The
                default catalogue is not: it is the end of the chain.
              </Callout>
            </section>

            {/* Section 5 — Cause 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Cause 2: the key exists, but its message is an empty string
              </h2>
              <p className="text-muted-foreground mb-4">
                This is the trap that costs people an afternoon. A key that is <em>present</em> in
                the user&rsquo;s locale with an empty <Code>message</Code> value ends the lookup
                there. Chrome does not treat an empty value as &ldquo;untranslated&rdquo; and it
                does <strong>not</strong> fall back to <Code>default_locale</Code> for that key.
              </p>
              <CodeBlock>{`// _locales/de/messages.json  ← the user's locale
{
  "saveButton": { "message": "" }     ← lookup stops here, returns ""
}

// _locales/en/messages.json  ← default_locale, never consulted for this key
{
  "saveButton": { "message": "Save" }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The fallback chain operates at the level of <em>keys</em>, not values. Once a key is
                found in a catalogue, that catalogue&rsquo;s value wins — even when the value is a
                zero-length string.
              </p>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">Confirm it:</p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  Check <Code>chrome.i18n.getUILanguage()</Code> to learn which catalogue Chrome is
                  reading, then open that catalogue rather than the English one.
                </ListItem>
                <ListItem>
                  Switch Chrome&rsquo;s UI language to your default locale and retest. If the string
                  appears, the missing value is in the translated catalogue, not the default one.
                </ListItem>
              </ul>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">Fix:</p>
              <p className="text-muted-foreground mb-4">
                Delete the key entirely from the translated catalogue. An absent key falls back
                cleanly; an empty one does not. This is the rule to enforce in whatever produces
                your translated files — a machine translation pass that emits{" "}
                <Code>{'"message": ""'}</Code> for strings it skipped has quietly broken every
                locale it touched.
              </p>
              <CodeBlock>{`// _locales/de/messages.json — correct
{
  "appName": { "message": "Meine Erweiterung" }
  // saveButton omitted entirely → falls back to en
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The same rule is covered from the manifest side in{" "}
                <GuideLink href="/guides/default-locale-rules-and-errors">
                  default_locale: rules and common errors
                </GuideLink>
                .
              </p>
            </section>

            {/* Section 6 — Cause 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Cause 3: the key name does not match the catalogue
              </h2>
              <p className="text-muted-foreground mb-4">
                A one-character difference between the string in your code and the key in your JSON
                is indistinguishable, at runtime, from the key not existing at all. Both produce{" "}
                <Code>&quot;&quot;</Code>.
              </p>
              <div className="space-y-3">
                <ComparisonRow
                  wrong={'getMessage("save_button")'}
                  right={'getMessage("saveButton")'}
                  note="Separator style drift — snake_case in the code, camelCase in the catalogue."
                />
                <ComparisonRow
                  wrong={'getMessage("popup.title")'}
                  right={'getMessage("popupTitle")'}
                  note="Chrome message names are flat. There is no nested-key or dot-path lookup."
                />
                <ComparisonRow
                  wrong={'getMessage("saveButon")'}
                  right={'getMessage("saveButton")'}
                  note="A plain typo. Nothing warns you; the label just renders blank."
                />
              </div>
              <Callout type="warning">
                Casing deserves particular care. Rather than relying on any leniency in the lookup,
                treat message names as <strong>exact-match</strong> identifiers: the string you pass
                to <Code>getMessage()</Code> should be character-for-character identical to the key
                in <Code>messages.json</Code>, including case. That practice is correct under every
                interpretation and costs nothing. It also keeps your keys usable from{" "}
                <Code>__MSG_name__</Code> manifest substitutions and from any tooling that reads the
                catalogue.
              </Callout>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                Fix — remove the possibility of drift:
              </p>
              <CodeBlock>{`// messages.js — one module owns every key
export const MSG = {
  appName: "appName",
  saveButton: "saveButton",
  popupTitle: "popupTitle",
};

export function t(key, substitutions) {
  const value = chrome.i18n.getMessage(key, substitutions);
  if (value === "" || value === undefined) {
    console.warn("[i18n] unresolved key:", key);
    return key; // visible in the UI, instead of a blank
  }
  return value;
}

// call sites
t(MSG.saveButton);`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Returning the key itself when the lookup fails converts a silent blank into a
                visible defect. You will find these in the first minute of manual testing instead of
                after a release. In TypeScript, deriving a union type from the catalogue turns the
                same class of bug into a compile error.
              </p>
              <p className="text-muted-foreground mt-4">
                A static check over your catalogue and call sites catches these before they ship —
                see{" "}
                <GuideLink href="/guides/validate-messages-json">
                  validating messages.json
                </GuideLink>
                .
              </p>
            </section>

            {/* Section 7 — Cause 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Cause 4: the locale folder name is wrong or unsupported
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome accepts a fixed set of locale codes under <Code>_locales/</Code>, written
                with an underscore rather than a hyphen. A folder outside that set is not an error —
                the reference is explicit:
              </p>
              <Callout type="info">
                &ldquo;If you use an unsupported locale, Google Chrome ignores it.&rdquo;
              </Callout>
              <p className="text-muted-foreground mt-4">
                Ignored, not rejected. The extension loads, the folder sits there looking correct,
                and every key in it resolves to <Code>&quot;&quot;</Code> for the users it was
                supposed to serve — who instead silently get the <Code>default_locale</Code>{" "}
                strings, or nothing at all if the key is absent from the default catalogue too.
              </p>
              <div className="space-y-3 mt-4">
                <ComparisonRow
                  wrong="_locales/pt-BR/"
                  right="_locales/pt_BR/"
                  note="Hyphen instead of underscore. This is the most common form of the mistake."
                />
                <ComparisonRow
                  wrong="_locales/zh-Hans/"
                  right="_locales/zh_CN/"
                  note="Chrome uses region-based Chinese codes, not script subtags."
                />
                <ComparisonRow
                  wrong="_locales/en-us/"
                  right="_locales/en_US/"
                  note="The region part is uppercase. Match the code exactly as Chrome writes it."
                />
              </div>
              <p className="text-muted-foreground mt-4">
                The full list of accepted codes, and the traps in it, are covered in{" "}
                <GuideLink href="/guides/chrome-extension-locale-codes">
                  Chrome extension locale codes
                </GuideLink>
                .
              </p>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">Confirm it:</p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  Log <Code>chrome.i18n.getUILanguage()</Code>. Compare its output to your folder
                  names, character by character. A mismatch in separator or case is a mismatch.
                </ListItem>
                <ListItem>
                  Run the <Code>fetch()</Code> snippet from earlier against the suspect path. If the
                  file loads but the strings still do not resolve, the file is present on disk but
                  the folder name is not one Chrome recognises.
                </ListItem>
              </ul>
            </section>

            {/* Section 8 — Cause 5 (call site) */}
            <section id="call-site">
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Cause 5: the call site is invalid — you get undefined, not &quot;&quot;
              </h2>
              <p className="text-muted-foreground mb-4">
                Two conditions make <Code>getMessage()</Code> return <Code>undefined</Code> rather
                than a string. Neither has anything to do with your catalogue, and both are easy to
                miss because <Code>undefined</Code> also renders as nothing in most UI code.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <strong>
                    <Code>messageName</Code> is not a string.
                  </strong>{" "}
                  Passing a number, an object, <Code>null</Code>, or an accidentally{" "}
                  <Code>undefined</Code> variable. This shows up when keys are computed —{" "}
                  <Code>getMessage(config.labelKey)</Code> where <Code>labelKey</Code> was never
                  set.
                </ListItem>
                <ListItem>
                  <strong>More than 9 substitutions.</strong> The substitution mechanism runs from{" "}
                  <Code>$1</Code> to <Code>$9</Code>. Pass an array of ten or more and the call is
                  rejected outright.
                </ListItem>
              </ul>
              <CodeBlock>{`chrome.i18n.getMessage("greeting", ["Ada"]);        // → "Hello, Ada"
chrome.i18n.getMessage("noSuchKey");               // → ""        (catalogue miss)
chrome.i18n.getMessage(undefined);                 // → undefined (bad messageName)
chrome.i18n.getMessage(42);                        // → undefined (bad messageName)
chrome.i18n.getMessage("row", [
  "a","b","c","d","e","f","g","h","i","j"          // 10 substitutions
]);                                                // → undefined (max is 9)`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                If you genuinely need more than nine values in one string, the string is doing too
                much. Split it into several messages and compose them, or move the variable parts
                out of the translated text entirely.
              </p>
              <Callout type="warning">
                A single substitution may be passed as a bare string or as a one-element array. Be
                consistent — mixing the two forms across a codebase is a reliable source of
                &ldquo;works here, blank there&rdquo; reports.
              </Callout>
            </section>

            {/* Section 9 — Cause 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Cause 6: a placeholder is used but never declared
              </h2>
              <p className="text-muted-foreground mb-4">
                Named placeholders written as <Code>$name$</Code> inside a <Code>message</Code> are
                only meaningful when a matching entry exists in that message&rsquo;s{" "}
                <Code>placeholders</Code> block. Write one without the other and the entry is
                malformed.
              </p>
              <CodeBlock>{`// Broken — $USER$ is referenced but never declared
{
  "greeting": {
    "message": "Hello, $USER$"
  }
}

// Correct
{
  "greeting": {
    "message": "Hello, $USER$",
    "placeholders": {
      "user": {
        "content": "$1",
        "example": "Ada"
      }
    }
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Chrome does not surface a per-message diagnostic for this, so what you observe is
                either a literal <Code>$USER$</Code> rendered in your UI or — if the entry was
                dropped during catalogue parsing — the same empty string this whole page is about.
                Rather than depending on which of those it is, treat an undeclared placeholder as a
                bug to be caught before load: it is never correct.
              </p>
              <Callout type="info">
                Numbered substitutions (<Code>$1</Code> through <Code>$9</Code>) placed directly in
                the <Code>message</Code> string need no <Code>placeholders</Code> block. The block
                exists so that translators see a named, documented slot with an <Code>example</Code>{" "}
                instead of a bare positional marker — which is worth the extra lines in any message
                a human will translate. Keep the two styles distinct within a message; see{" "}
                <GuideLink href="/guides/messages-json-format-explained">
                  the messages.json format explained
                </GuideLink>{" "}
                for the full grammar.
              </Callout>
            </section>

            {/* Section 10 — Cause 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Cause 7: the extension was never reloaded
              </h2>
              <p className="text-muted-foreground mb-4">
                Message catalogues are read when the extension loads. Editing{" "}
                <Code>_locales/en/messages.json</Code> on disk does not change what a running
                extension returns, and neither does refreshing the popup or the options page — those
                are just documents inside an already-loaded extension.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">
                What actually picks up a catalogue edit:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  The reload control on the extension&rsquo;s card at{" "}
                  <Code>chrome://extensions</Code>.
                </ListItem>
                <ListItem>
                  A framework dev server that rebuilds and triggers an extension reload — but only
                  if its watcher is actually configured to watch your locale files. Several build
                  setups treat <Code>_locales</Code> as a static asset directory that is copied
                  once.
                </ListItem>
              </ul>
              <Callout type="warning">
                If a catalogue edit appears to have no effect, verify against the built output
                before you doubt the code. Run the <Code>fetch()</Code> snippet: if it prints the
                old value, your build did not copy the new file and the extension is behaving
                correctly on stale input.
              </Callout>
            </section>

            {/* Section 11 — what is NOT this symptom */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What this symptom is <em>not</em>
              </h2>
              <p className="text-muted-foreground mb-4">
                Three neighbouring failures look similar in a bug report but are diagnosed
                completely differently. Ruling them out early saves time.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">
                1. The extension does not load at all
              </p>
              <p className="text-muted-foreground mb-3">
                If <Code>default_locale</Code> names a folder that is not present, Chrome refuses to
                load the extension and says so explicitly:
              </p>
              <ErrorBlock>
                Could not load extension from &lsquo;/path/to/my-extension&rsquo;.
                {"\n"}Catalog file is missing for locale en.
              </ErrorBlock>
              <p className="text-muted-foreground mt-4 mb-3">
                Same for the pairing rule between the manifest field and the directory:
              </p>
              <ErrorBlock>
                Could not load extension from &lsquo;/path/to/my-extension&rsquo;.
                {"\n"}default_locale is required if _locales/ is present.
              </ErrorBlock>
              <p className="text-muted-foreground mt-4">
                These are loud, load-time failures with an exact message. If you are seeing one of
                them you do not have a <Code>getMessage()</Code> problem — you have a manifest
                problem, and{" "}
                <GuideLink href="/guides/default-locale-rules-and-errors">
                  default_locale: rules and common errors
                </GuideLink>{" "}
                covers each one.
              </p>
              <p className="text-muted-foreground mt-6 mb-3 font-medium text-sm">
                2. A TypeError instead of a blank string
              </p>
              <p className="text-muted-foreground">
                <Code>Cannot read properties of undefined</Code> on <Code>chrome.i18n</Code> means
                the API is not present in that execution context at all. The usual cause is code
                that was injected into the page&rsquo;s own JavaScript world rather than running as
                a content script, where extension APIs are not exposed. That is a context problem,
                not a catalogue problem.
              </p>
              <p className="text-muted-foreground mt-6 mb-3 font-medium text-sm">
                3. A literal <Code>__MSG_appName__</Code> in the UI
              </p>
              <p className="text-muted-foreground">
                Manifest substitution only applies to specific localizable manifest fields, and only
                when <Code>default_locale</Code> is set. Seeing the raw <Code>__MSG_key__</Code>{" "}
                token means the substitution never ran — a different mechanism from{" "}
                <Code>getMessage()</Code>, covered in{" "}
                <GuideLink href="/guides/msg-key-manifest-json">
                  __MSG_key__ in manifest.json
                </GuideLink>
                .
              </p>
            </section>

            {/* Section 12 — decision table */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Diagnostic table</h2>
              <p className="text-muted-foreground mb-4">
                Work down the table. The first row whose observation matches is your cause.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Observation</th>
                      <th className="text-left px-4 py-3 font-semibold">Cause</th>
                      <th className="text-left px-4 py-3 font-semibold">Fix</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DIAGNOSTIC_ROWS.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs align-top">{row.observation}</td>
                        <td className="px-4 py-3 text-xs align-top text-muted-foreground">
                          {row.cause}
                        </td>
                        <td className="px-4 py-3 text-xs align-top text-muted-foreground">
                          {row.fix}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 13 — prevention */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Making the failure loud in the first place
              </h2>
              <p className="text-muted-foreground mb-4">
                Every cause above shares one property: the runtime does not tell you. The durable
                fix is not to memorise the causes but to stop the empty string from reaching your UI
                unnoticed.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <strong>
                    Never call <Code>getMessage()</Code> directly.
                  </strong>{" "}
                  Route every call through a wrapper that checks for <Code>&quot;&quot;</Code> and{" "}
                  <Code>undefined</Code> and logs the key.
                </ListItem>
                <ListItem>
                  <strong>Return the key on failure in development.</strong> A button labelled{" "}
                  <Code>saveButton</Code> is an obvious defect; a button labelled nothing is not.
                </ListItem>
                <ListItem>
                  <strong>Diff your catalogues in CI.</strong> Every translated file should be a
                  subset of the default one, with no empty <Code>message</Code> values and no keys
                  the default catalogue lacks.
                </ListItem>
                <ListItem>
                  <strong>Assert your locale folder names against Chrome&rsquo;s list.</strong> A
                  string comparison in a build script catches <Code>pt-BR</Code> before a user does.
                </ListItem>
              </ul>
            </section>

            {/* FAQ */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Frequently asked questions</h2>
              <div className="space-y-5">
                {FAQS.map((faq, i) => (
                  <div key={i}>
                    <h3 className="font-semibold mb-1">{faq.question}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Catalogues that cannot produce an empty string
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack takes your source <Code>messages.json</Code>, translates it, and returns
                a <Code>_locales</Code> ZIP — no account, no subscription, pay once. Placeholders
                such as <Code>$PLACEHOLDER$</Code> and <Code>$1</Code> are preserved rather than
                translated, and untranslated keys are never emitted as empty <Code>message</Code>{" "}
                values. All 52 locales it ships are valid Chrome <Code>_locales</Code> folder names,
                so none of them can be silently ignored.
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

function ListItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="text-muted-foreground mt-1 shrink-0">•</span>
      <span>{children}</span>
    </li>
  );
}

// --- Data ---

const DIAGNOSTIC_ROWS = [
  {
    observation: 'Returns undefined, not ""',
    cause: "messageName is not a string, or more than 9 substitutions were passed",
    fix: "Log typeof messageName and the substitution array length at the call site",
  },
  {
    observation: "Every key is empty, including @@extension_id",
    cause: "The i18n subsystem is not resolving at all for this context or locale folder",
    fix: "Check getUILanguage() against your _locales folder names",
  },
  {
    observation: "One key is empty, the rest work",
    cause: "That key is absent from the default_locale catalogue, or misspelled at the call site",
    fix: "Print the catalogue key list and compare character by character",
  },
  {
    observation: "Empty only in one language, fine in English",
    cause: 'That locale\'s catalogue has the key with "message": ""',
    fix: "Delete the key from the translated catalogue so it falls back",
  },
  {
    observation: "A whole locale is ignored, users see the default strings",
    cause: "The folder name is not a supported Chrome locale code (e.g. pt-BR instead of pt_BR)",
    fix: "Rename the folder to the exact code Chrome accepts",
  },
  {
    observation: "The edit to messages.json changed nothing",
    cause:
      "Catalogues are read at load time; the extension was never reloaded, or the build did not copy the file",
    fix: "Reload from chrome://extensions and verify the built output, not the source",
  },
  {
    observation: "$USER$ renders literally in the UI",
    cause: "The placeholder is referenced in message but has no entry in the placeholders block",
    fix: "Declare the placeholder with content and example, or use $1 directly",
  },
  {
    observation: "TypeError on chrome.i18n instead of an empty string",
    cause: "chrome.i18n is not available in that execution context",
    fix: "Run the call from a content script, popup, options page or service worker",
  },
];

const FAQS = [
  {
    question: "Why does chrome.i18n.getMessage() return an empty string instead of throwing?",
    answer:
      "Because that is the documented contract: \"If the message is missing, this method returns an empty string ('').\" getMessage() is synchronous and returns a string, so it has no error channel — no callback with chrome.runtime.lastError, no rejected promise, and no exception for a missing key. Detecting the failure is the caller's responsibility.",
  },
  {
    question: 'What is the difference between getMessage() returning "" and returning undefined?',
    answer:
      "An empty string means the call was valid and the lookup found no usable value — a catalogue problem. undefined means the call itself was rejected before any lookup happened: messageName was not a string, or more than 9 substitutions were passed. Comparing with === against both values, rather than using a falsy check, tells you which class of bug you have.",
  },
  {
    question:
      "Does Chrome fall back to default_locale when a translated message is an empty string?",
    answer:
      'No. The fallback chain works at the level of keys, not values. If the key exists in the user\'s locale catalogue with "message": "", the lookup stops there and returns the empty string. To get fallback behaviour, omit the key from the translated catalogue entirely.',
  },
  {
    question: "Do I have to reload my Chrome extension after editing messages.json?",
    answer:
      "Yes. Message catalogues are read when the extension loads, so refreshing the popup or options page is not enough. Use the reload control on the extension's card at chrome://extensions. If a dev server is involved, confirm it actually rebuilds and copies _locales — many setups treat it as a static directory that is copied only once.",
  },
  {
    question: "Why does my _locales/pt-BR folder not work?",
    answer:
      'Chrome accepts a fixed set of locale codes written with an underscore, so the folder must be pt_BR. For an unrecognised code the documentation states: "If you use an unsupported locale, Google Chrome ignores it." The extension still loads and the folder is silently skipped, which is why every key in it comes back empty.',
  },
  {
    question: "Can chrome.i18n.getMessage() be called from a Manifest V3 service worker?",
    answer:
      "Yes. getMessage() is synchronous and works in a service worker, which is an advantage there: there is no promise to await and no state to lose across a restart. What does not work in a service worker is DOM-based localization, since a service worker cannot access the DOM or the window interface.",
  },
];
