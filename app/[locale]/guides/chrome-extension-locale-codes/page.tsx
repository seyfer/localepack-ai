import { Link } from "@/i18n/navigation";
import { getLanguageByCode, SUPPORTED_LANGUAGES } from "@/lib/languages";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/chrome-extension-locale-codes" as const;
const TITLE = "Chrome extension locale codes: all 55";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: TITLE,
    description:
      "Every locale code Chrome accepts as a _locales folder name, with language and native names, plus the underscore-vs-hyphen trap that makes pt-BR silently fail.",
    alternates,
    openGraph: {
      title: TITLE,
      description:
        "The complete list of Chrome _locales folder names, why pt-BR is silently ignored but pt_BR works, and when to ship regional English.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function ChromeExtensionLocaleCodes({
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
            <span className="text-foreground">Chrome locale codes</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-08-08" className="text-sm text-muted-foreground block mb-4">
              August 8, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{TITLE}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Chrome accepts exactly {CHROME_LOCALES.length} locale codes as subfolder names inside{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>.
              Anything else is ignored silently — no error, no warning, no log line. This page is
              the complete list, plus the two rules that cause almost every &ldquo;my translations
              aren&rsquo;t showing up&rdquo; bug report.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 — the underscore rule */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Rule 1: underscores, not hyphens
              </h2>
              <p className="text-muted-foreground mb-4">
                BCP&#8209;47 — the standard behind{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  Accept-Language
                </code>{" "}
                headers, HTML{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">lang</code>{" "}
                attributes,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">Intl</code>{" "}
                locales, i18next, Rails, iOS and virtually every translation platform — writes
                language-region tags with a hyphen:{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt-BR</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">zh-CN</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">en-US</code>.
              </p>
              <p className="text-muted-foreground mb-4">
                Chrome extension{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder names use an underscore:{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt_BR</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">zh_CN</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">en_US</code>. The
                language subtag is lowercase and the region subtag is uppercase, exactly as spelled
                in the table below.
              </p>
              <Callout type="warning">
                From the{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  chrome.i18n
                </code>{" "}
                documentation: &ldquo;If you use an unsupported locale, Google Chrome ignores
                it.&rdquo; That is the entire failure mode. The extension still loads. The Web Store
                still accepts the ZIP. Users in that language simply see your{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                strings forever, and nothing in DevTools tells you why.
              </Callout>

              <p className="text-muted-foreground mt-6 mb-3 font-medium text-sm">
                Wrong — BCP&#8209;47 hyphens. These four folders are dead weight in the ZIP:
              </p>
              <ErrorBlock>
                {`_locales/
├── en/
│   └── messages.json
├── pt-BR/          ← ignored
│   └── messages.json
├── zh-CN/          ← ignored
│   └── messages.json
├── es-419/         ← ignored
│   └── messages.json
└── en-GB/          ← ignored
    └── messages.json`}
              </ErrorBlock>

              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                Right — underscores, uppercase region:
              </p>
              <CodeBlock>{`_locales/
├── en/
│   └── messages.json
├── pt_BR/
│   └── messages.json
├── zh_CN/
│   └── messages.json
├── es_419/
│   └── messages.json
└── en_GB/
    └── messages.json`}</CodeBlock>

              <p className="text-muted-foreground mt-4 mb-3">
                Casing matters too. Chrome matches the folder name against its list literally:
              </p>
              <div className="space-y-3">
                <ComparisonRow
                  wrong="_locales/pt-BR/"
                  right="_locales/pt_BR/"
                  note="Hyphen is the single most common cause of a silently ignored locale folder."
                />
                <ComparisonRow
                  wrong="_locales/pt_br/"
                  right="_locales/pt_BR/"
                  note="The region subtag is uppercase. Lowercase is not on the supported list."
                />
                <ComparisonRow
                  wrong="_locales/zh-Hans/"
                  right="_locales/zh_CN/"
                  note="Chrome has no script-subtag locales. Simplified Chinese is zh_CN."
                />
              </div>

              <h3 className="text-lg font-semibold tracking-tight mt-8 mb-3">
                Why this bites in CI, not on your laptop
              </h3>
              <p className="text-muted-foreground mb-4">
                Almost nothing upstream of your build emits underscores. Translation platforms
                export{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt-BR.json</code>
                . Your i18n library&rsquo;s locale directory is named{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">zh-CN</code>.
                Your CI script copies the directory tree as-is into{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">dist/</code>. So
                a rename step is usually required, and it belongs in the build — not in a manual
                checklist someone forgets before a release:
              </p>
              <CodeBlock>{`# Rename BCP-47 directories to Chrome _locales names
for dir in dist/_locales/*-*/; do
  name=$(basename "$dir")
  # pt-BR -> pt_BR, zh-CN -> zh_CN, es-419 -> es_419
  mv "$dir" "dist/_locales/\${name//-/_}"
done`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                That naive rename handles the common cases because Chrome&rsquo;s region subtags are
                already uppercase in BCP&#8209;47 form. It does <em>not</em> fix{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">zh-Hans</code> or{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt</code>, which
                have no direct Chrome equivalent — see the mapping notes below the table. The only
                reliable check is to compare your output folder names against the supported list and
                fail the build on a mismatch.
              </p>
            </section>

            {/* Section 2 — the table */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                All {CHROME_LOCALES.length} supported{" "}
                <code className="text-2xl font-mono">_locales</code> codes
              </h2>
              <p className="text-muted-foreground mb-4">
                Every code below is valid as a folder name under{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>{" "}
                and as a value for{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>
                . The last column marks the {SUPPORTED_LANGUAGES.length} locales LocalePack
                translates into.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="text-left px-4 py-3 font-semibold">Code</th>
                        <th className="text-left px-4 py-3 font-semibold">Language</th>
                        <th className="text-left px-4 py-3 font-semibold">Native name</th>
                        <th className="text-left px-4 py-3 font-semibold whitespace-nowrap">
                          LocalePack
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {CHROME_LOCALES.map((row, i) => (
                        <tr
                          key={row.code}
                          className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                        >
                          <td className="px-4 py-2.5 font-mono text-xs align-top whitespace-nowrap">
                            {row.code}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-muted-foreground align-top">
                            {row.name}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-muted-foreground align-top">
                            {row.nativeName}
                          </td>
                          <td className="px-4 py-2.5 text-xs align-top">
                            {row.inLocalePack ? (
                              <span className="text-green-700 dark:text-green-400">✓</span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                {CHROME_LOCALES.length} codes total. LocalePack ships {SUPPORTED_LANGUAGES.length}{" "}
                of them; the {CHROME_LOCALES.length - SUPPORTED_LANGUAGES.length} it does not are
                the English regional variants, which are a copywriting decision rather than a
                translation job — see below.
              </p>

              <h3 className="text-lg font-semibold tracking-tight mt-8 mb-3">Notes on the list</h3>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <strong className="text-foreground">
                    There is no bare{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">zh</code> and
                    no bare{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt</code>.
                  </strong>{" "}
                  Chinese exists only as{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">zh_CN</code> and{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">zh_TW</code>;
                  Portuguese only as{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_BR</code> and{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_PT</code>. If
                  your source files are named{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">zh</code> or{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt</code>, you
                  must decide which variant they represent before shipping.
                </ListItem>
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">es_419</code>{" "}
                  uses a numeric UN M.49 region code, not a country code. 419 is Latin America. It
                  sits alongside{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">es</code>, which
                  in practice serves European Spanish.
                </ListItem>
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">fil</code>{" "}
                  (Filipino) is a three-letter code. It is <em>not</em>{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">tl</code>, and{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">tl</code> is not
                  on the list.
                </ListItem>
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">no</code> is the
                  only Norwegian code. Neither{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">nb</code> nor{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">nn</code>{" "}
                  appears.
                </ListItem>
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">ar</code>,{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">fa</code> and{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">he</code> are
                  right-to-left. Shipping the catalog is the easy half; your popup and options page
                  need RTL layout handling to match.
                </ListItem>
                <ListItem>
                  Several widely requested languages are simply absent — among them Urdu, Punjabi,
                  Icelandic, Macedonian, Georgian, Armenian, Azerbaijani, Nepali, Sinhala, Khmer,
                  Burmese and Lao. There is no way to add them: an unlisted folder name is ignored.
                </ListItem>
              </ul>
            </section>

            {/* Section 3 — copy-paste list */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Copy-paste list of all {CHROME_LOCALES.length} codes
              </h2>
              <p className="text-muted-foreground mb-4">
                Grab this for a build script, a validation config, or a spreadsheet:
              </p>
              <CodeBlock>{CODE_LIST_TEXT}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3">
                As a shell array, so you can scaffold folders or validate an existing tree:
              </p>
              <CodeBlock>{`CHROME_LOCALES=(
${CODE_LIST_TEXT.split("\n")
  .map(line => `  ${line}`)
  .join("\n")}
)

# Scaffold every folder you intend to ship
for code in "\${CHROME_LOCALES[@]}"; do
  mkdir -p "_locales/$code"
done

# Or: fail the build if any existing folder is not on the list
for dir in _locales/*/; do
  code=$(basename "$dir")
  case " \${CHROME_LOCALES[*]} " in
    *" $code "*) ;;
    *) echo "Unsupported locale folder: $code" && exit 1 ;;
  esac
done`}</CodeBlock>
              <Callout type="info">
                A validation loop like the one above is worth ten minutes of your time. Chrome will
                never tell you that{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  _locales/pt-BR
                </code>{" "}
                is wrong, so the check has to live in your pipeline. Pair it with a JSON validity
                check on each{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                — see{" "}
                <Link href="/guides/validate-messages-json" className="underline">
                  validating messages.json
                </Link>
                .
              </Callout>
            </section>

            {/* Section 4 — runtime selection */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                How Chrome picks a locale at runtime
              </h2>
              <p className="text-muted-foreground mb-4">
                The locale Chrome resolves for your extension follows the browser&rsquo;s UI
                language, not the language of the page the user is looking at and not the operating
                system on its own. You can read the value your extension is running under:
              </p>
              <CodeBlock>{`// Synchronous, returns a string like "en-US" or "pt-BR"
const uiLanguage = chrome.i18n.getUILanguage();

// Asynchronous, returns the user's accept-languages list
const accepted = await chrome.i18n.getAcceptLanguages();`}</CodeBlock>
              <Callout type="info">
                Note the shape of the return value:{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  getUILanguage()
                </code>{" "}
                gives you a BCP&#8209;47 tag with a <em>hyphen</em>, while your folders use{" "}
                <em>underscores</em>. If you compare the two directly — for example to decide
                whether you shipped a catalog for the current user — convert first.
              </Callout>
              <p className="text-muted-foreground mt-6 mb-4">
                From there, Chrome selects a catalog by narrowing from the most specific match
                toward your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>
                . The practical model:
              </p>
              <CodeBlock>{`Browser UI language: pt-BR

  1. _locales/pt_BR/messages.json   ← exact match, if you shipped it
  2. _locales/pt/…                  ← base language — but "pt" is not a
                                       supported Chrome code, so for
                                       Portuguese this step cannot exist
  3. _locales/en/messages.json      ← default_locale, always the last resort

Result: getMessage() always returns a string, never throws.`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                Rather than lean on the exact intermediate steps, design so the outcome is the same
                either way. Two rules make the fallback question moot:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <strong className="text-foreground">
                    Ship the base language alongside any regional variant.
                  </strong>{" "}
                  If you ship{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">en_GB</code>,
                  also ship{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">en</code>. A user
                  in Canada or Ireland then lands on real English regardless of how the narrowing
                  works, instead of possibly dropping all the way through to{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    default_locale
                  </code>
                  . The same applies to{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">es</code> next to{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">es_419</code>.
                </ListItem>
                <ListItem>
                  <strong className="text-foreground">
                    Keep{" "}
                    <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                      default_locale
                    </code>{" "}
                    complete.
                  </strong>{" "}
                  It is the floor of the chain and the one catalog that must contain every key. See{" "}
                  <Link href="/guides/default-locale-rules-and-errors" className="underline">
                    default_locale rules and errors
                  </Link>
                  .
                </ListItem>
                <ListItem>
                  Fallback works per key, not per file. A key present in{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_BR</code> with
                  an empty{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">message</code>{" "}
                  value returns an empty string — it does not fall back. Omit untranslated keys
                  instead of shipping empty ones.
                </ListItem>
              </ul>
              <Callout type="warning">
                Chrome resolves the locale once, when the extension loads. Changing the browser
                language mid-session does not re-run{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  getMessage()
                </code>{" "}
                against a different catalog for an already-running extension, so test locale changes
                with a fresh browser start rather than a page reload.
              </Callout>
            </section>

            {/* Section 5 — English variants */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The English variants: en, en_AU, en_GB, en_US
              </h2>
              <p className="text-muted-foreground mb-4">
                English is the only language on the list with regional variants that are not about
                translation at all — nobody is translating English into English. They exist for
                spelling and vocabulary:{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">colour</code> vs{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">color</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">organise</code>{" "}
                vs{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">organize</code>,{" "}
                <em>autumn</em> vs <em>fall</em>, and formatting conventions your copy might hard
                code.
              </p>

              <h3 className="text-lg font-semibold tracking-tight mt-6 mb-3">
                When <code className="text-lg font-mono">en</code> alone is enough
              </h3>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  Your UI is short — buttons, labels, a handful of tooltips. The spelling delta
                  across variants is usually zero or one word.
                </ListItem>
                <ListItem>
                  You have no dedicated copywriter. Three near-identical catalogs that drift apart
                  are worse than one that is right.
                </ListItem>
                <ListItem>
                  You are optimising for effort. Every extra variant is another file to keep in sync
                  on every string change, forever.
                </ListItem>
              </ul>

              <h3 className="text-lg font-semibold tracking-tight mt-6 mb-3">
                When regional English earns its place
              </h3>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  Your extension has substantial prose — onboarding, an options page with
                  explanations, error messages written in full sentences. Spelling differences
                  become visible at that volume.
                </ListItem>
                <ListItem>
                  You are selling to a specific market where the wrong spelling reads as careless,
                  or where terminology genuinely differs (billing, legal, education, healthcare).
                </ListItem>
                <ListItem>
                  You already maintain a US and a UK voice for a website or marketing site, so the
                  copy exists and only needs porting.
                </ListItem>
              </ul>

              <Callout type="info">
                If you do ship variants, ship{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">en</code> too
                and point{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                at it. Setting{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                to <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">en_US</code>{" "}
                and omitting{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">en</code> leaves
                every other English-speaking region depending on fallback behaviour you would rather
                not have to reason about.
              </Callout>

              <p className="text-muted-foreground mt-4">
                This is why LocalePack ships {SUPPORTED_LANGUAGES.length} locales rather than{" "}
                {CHROME_LOCALES.length}: the three English variants are an editorial call about your
                own source copy, not something a translation step should invent for you.
              </p>
            </section>

            {/* Section 6 — store listing vs _locales */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Store listing languages are a different surface
              </h2>
              <p className="text-muted-foreground mb-4">
                The codes on this page govern strings <em>inside</em> your extension: the popup, the
                options page, context menu items, and the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                substitutions in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>
                .
              </p>
              <p className="text-muted-foreground mb-4">
                Your Chrome Web Store listing — the title, summary, detailed description and
                screenshots a user reads <em>before</em> installing — is localised separately, in
                the Developer Dashboard, with its own language set. Translating one does not
                translate the other, and the two lists are not identical. It is entirely possible to
                have a fully localised extension with an English-only store listing, which is the
                worse half to leave undone: the listing is what decides whether the install happens
                at all.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales/</code>{" "}
                  — in-product strings, shipped in the ZIP, codes from the table above.
                </ListItem>
                <ListItem>
                  Store listing — marketing copy, entered per language in the Developer Dashboard,
                  not part of your build.
                </ListItem>
              </ul>
              <p className="text-muted-foreground mt-4">
                The differences are covered in detail in{" "}
                <Link href="/guides/store-listing-vs-in-extension-i18n" className="underline">
                  store listing vs in-extension i18n
                </Link>
                .
              </p>
            </section>

            {/* Section 7 — checklist */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Pre-release checklist</h2>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  Every folder under{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales/</code>{" "}
                  is on the {CHROME_LOCALES.length}-code list — spelled with an underscore and an
                  uppercase region subtag.
                </ListItem>
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    default_locale
                  </code>{" "}
                  is set, is on the list, and has a matching folder containing every key.
                </ListItem>
                <ListItem>
                  Base language folders exist next to any regional variants (
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">en</code> with{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">en_GB</code>,{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">es</code> with{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">es_419</code>).
                </ListItem>
                <ListItem>
                  No empty{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    {'"message": ""'}
                  </code>{" "}
                  values left behind by a partial translation pass.
                </ListItem>
                <ListItem>
                  Each{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    messages.json
                  </code>{" "}
                  is valid JSON with no trailing commas and no comments.
                </ListItem>
                <ListItem>
                  The ZIP you upload preserves the folder names — some archive tools normalise case.
                  Unzip your own artifact and look before you submit.
                </ListItem>
              </ul>
            </section>

            {/* FAQ */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Frequently asked questions</h2>
              <div className="space-y-5">
                {FAQS.map(faq => (
                  <div key={faq.question}>
                    <h3 className="font-semibold mb-1.5">{faq.question}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Related */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Related guides</h2>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <Link
                    href="/guides/chrome-extension-i18n-locales-structure"
                    className="underline"
                  >
                    Chrome extension i18n: the _locales folder structure
                  </Link>{" "}
                  — where the folders live and what goes inside them.
                </ListItem>
                <ListItem>
                  <Link href="/guides/default-locale-rules-and-errors" className="underline">
                    default_locale: rules and common errors
                  </Link>{" "}
                  — the exact Chrome load errors and how to fix each one.
                </ListItem>
                <ListItem>
                  <Link href="/guides/store-listing-vs-in-extension-i18n" className="underline">
                    Store listing vs in-extension i18n
                  </Link>{" "}
                  — the two localisation surfaces and why both matter.
                </ListItem>
              </ul>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Every LocalePack folder is already a valid Chrome name
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Upload your{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                , pay once, download a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                — no account, no subscription. The {SUPPORTED_LANGUAGES.length} output folders are
                named <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_BR</code>,{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">zh_CN</code>,{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">es_419</code> and
                so on: every one is on the list above, so there is no rename step and nothing gets
                silently ignored. Placeholders like{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                and <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$1</code> come
                back intact.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate your messages.json into {SUPPORTED_LANGUAGES.length} locales →
              </Link>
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

/**
 * Every locale code Chrome accepts as a `_locales` subfolder name.
 * Order matches the reference list; near-alphabetical by code.
 */
const CHROME_LOCALE_CODES =
  `ar am bg bn ca cs da de el en en_AU en_GB en_US es es_419 et fa fi fil fr gu he hi hr hu id it ja kn ko lt lv ml mr ms nl no pl pt_BR pt_PT ro ru sk sl sr sv sw ta te th tr uk vi zh_CN zh_TW`.split(
    " ",
  );

/**
 * The only Chrome codes LocalePack does not ship, so their display names are not
 * available from SUPPORTED_LANGUAGES. Everything else is resolved from lib/languages.
 */
const ENGLISH_VARIANTS: Record<string, { name: string; nativeName: string }> = {
  en_AU: { name: "English (Australia)", nativeName: "English (AU)" },
  en_GB: { name: "English (United Kingdom)", nativeName: "English (UK)" },
  en_US: { name: "English (United States)", nativeName: "English (US)" },
};

const LOCALEPACK_CODES = new Set(SUPPORTED_LANGUAGES.map(lang => lang.code));

const CHROME_LOCALES = CHROME_LOCALE_CODES.map(code => {
  const shipped = getLanguageByCode(code);
  const variant = ENGLISH_VARIANTS[code];
  return {
    code,
    name: shipped?.name ?? variant?.name ?? code,
    nativeName: shipped?.nativeName ?? variant?.nativeName ?? code,
    inLocalePack: LOCALEPACK_CODES.has(code),
  };
});

/** The full list, five codes per line, for copy-pasting into a script. */
const CODE_LIST_TEXT = Array.from({ length: Math.ceil(CHROME_LOCALE_CODES.length / 5) }, (_, i) =>
  CHROME_LOCALE_CODES.slice(i * 5, i * 5 + 5).join(" "),
).join("\n");

const FAQS = [
  {
    question: "Why is my pt-BR folder ignored?",
    answer:
      'Because Chrome\'s supported locale for Brazilian Portuguese is pt_BR with an underscore, not pt-BR with a hyphen. The Chrome documentation states: "If you use an unsupported locale, Google Chrome ignores it." There is no error and no warning — the extension loads, the folder is skipped, and Brazilian users see your default_locale strings. Rename the folder to pt_BR and reload the extension.',
  },
  {
    question: "Does Chrome support en-GB for extensions?",
    answer:
      "Yes, as en_GB. Chrome supports four English codes for _locales folders: en, en_AU, en_GB and en_US. All four use underscores. If you ship a regional variant, ship the base en folder as well so English speakers outside those three regions still get English rather than falling through to your default_locale.",
  },
  {
    question: "How many locales does Chrome support for extensions?",
    answer:
      "Chrome accepts 55 locale codes as _locales subfolder names, covering roughly 50 languages plus regional variants for English, Spanish, Portuguese and Chinese. Any folder name outside that list is silently ignored. The complete list is in the table on this page.",
  },
  {
    question: "Is there a plain zh or pt locale code?",
    answer:
      "No. Chinese is available only as zh_CN (Simplified) and zh_TW (Traditional), and Portuguese only as pt_BR and pt_PT. A folder named zh or pt is not on the supported list and will be ignored, so you have to decide which variant your files represent. There is also no zh_Hans or zh_Hant — Chrome's list has no script subtags.",
  },
  {
    question: "What happens if a user's language is not in my _locales folder?",
    answer:
      "Chrome falls back to the catalog named by default_locale in your manifest, so chrome.i18n.getMessage() still returns a string rather than throwing or returning nothing. That makes default_locale the one catalog that must contain every key your extension uses. Fallback also works per key: a key that exists in a translated file with an empty message value returns an empty string instead of falling back.",
  },
  {
    question: "Are Chrome Web Store listing languages the same as _locales codes?",
    answer:
      "No. The _locales codes control strings inside the extension. Your store listing — title, summary, description and screenshots — is localised separately in the Chrome Web Store Developer Dashboard with its own language set, and it is not part of your build. Translating one does not translate the other.",
  },
];
