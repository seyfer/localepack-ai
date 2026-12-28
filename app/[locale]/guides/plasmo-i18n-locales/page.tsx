import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/plasmo-i18n-locales" as const;

const TITLE = "Plasmo i18n: the locales/ folder gotcha";

const FAQS = [
  {
    question: "Why are my Plasmo translations not appearing?",
    answer:
      "Almost always because the locale files are in _locales/ at the project root. Plasmo does not read that path. It expects locales/{lang}/messages.json, assets/_locales/{lang}/messages.json, or assets/locales/{lang}/messages.json. Move the folder to one of those three locations and rebuild.",
  },
  {
    question: "Where do locale files go in a Plasmo extension?",
    answer:
      "One of exactly three places: locales/{lang}/messages.json, assets/_locales/{lang}/messages.json, or assets/locales/{lang}/messages.json. The Plasmo documentation states you should pick one and stick to it.",
  },
  {
    question: "Can I unzip a _locales.zip into a Plasmo project?",
    answer:
      "Not at the project root. The ZIP contains a _locales/ directory, which is what Chrome loads from a built extension, but Plasmo generates that directory during the build. Unzip the contents into locales/ (or assets/_locales/) instead, and Plasmo will emit _locales/ in the build output for you.",
  },
  {
    question: "Where does default_locale go in Plasmo?",
    answer:
      'In package.json under the manifest key: { "manifest": { "default_locale": "en" } }. Plasmo generates manifest.json from package.json, so there is no manifest.json file to edit.',
  },
  {
    question: "What happens if I omit default_locale in Plasmo?",
    answer:
      "By default, Plasmo picks the first locale alphabetically available as default. So a project shipping ar and en will silently default to Arabic. Always declare default_locale explicitly.",
  },
  {
    question: "Do I need a Plasmo-specific i18n API?",
    answer:
      "No. Runtime lookups are plain chrome.i18n.getMessage('popup') with no Plasmo wrapper, so all standard chrome.i18n behaviour applies, including the locale fallback chain and returning an empty string for a missing message.",
  },
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: TITLE,
    description:
      "Plasmo does not read _locales/ at the project root. The three paths it does accept, where default_locale actually lives, and the alphabetical-default trap.",
    alternates,
    openGraph: {
      title: TITLE,
      description:
        "Plasmo does not read _locales/ at the project root. The three accepted paths, where default_locale lives, and how to place a translated _locales ZIP.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function PlasmoI18nLocales({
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
            <span className="text-foreground">Plasmo i18n</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-08-08" className="text-sm text-muted-foreground block mb-4">
              August 8, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{TITLE}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Every Chrome extension tutorial tells you to put translations in{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code> at
              the root of your project. In Plasmo that does nothing at all — the folder is ignored,
              the build succeeds, and your extension ships in one language. Here is where the files
              actually go.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 — the gotcha */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Plasmo does not read _locales/ at the project root
              </h2>
              <Callout type="warning">
                Plasmo accepts locale files in <strong>exactly three</strong> locations:
                <ul className="mt-3 space-y-1.5">
                  <li className="flex gap-2">
                    <span className="shrink-0">1.</span>
                    <code className="text-xs font-mono bg-amber-100/60 dark:bg-amber-900/40 px-1.5 py-0.5 rounded">
                      locales/{"{lang}"}/messages.json
                    </code>
                  </li>
                  <li className="flex gap-2">
                    <span className="shrink-0">2.</span>
                    <code className="text-xs font-mono bg-amber-100/60 dark:bg-amber-900/40 px-1.5 py-0.5 rounded">
                      assets/_locales/{"{lang}"}/messages.json
                    </code>
                  </li>
                  <li className="flex gap-2">
                    <span className="shrink-0">3.</span>
                    <code className="text-xs font-mono bg-amber-100/60 dark:bg-amber-900/40 px-1.5 py-0.5 rounded">
                      assets/locales/{"{lang}"}/messages.json
                    </code>
                  </li>
                </ul>
                <p className="mt-3">
                  The documentation is explicit on both points: &ldquo;Plasmo expects your locale
                  files in any of these locations&rdquo; and &ldquo;You will need to pick one and
                  stick to it!&rdquo;
                </p>
              </Callout>
              <p className="text-muted-foreground mt-4">
                Note what is <em>not</em> in that list: a bare{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>{" "}
                at the project root. That path is where the <em>built</em> extension carries its
                catalogues — Plasmo generates it for you during the build. Putting source files
                there yourself puts them somewhere the build never looks.
              </p>
              <div className="space-y-3 mt-4">
                <ComparisonRow
                  wrong={"_locales/en/messages.json"}
                  right={"locales/en/messages.json"}
                  note="No leading underscore, and not at the root. This is the most common of the three choices."
                />
                <ComparisonRow
                  wrong={"src/_locales/en/messages.json"}
                  right={"assets/_locales/en/messages.json"}
                  note="If you want to keep the underscore convention, it belongs under assets/, not src/."
                />
              </div>
            </section>

            {/* Section 2 — the ZIP */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Why unzipping a _locales ZIP at the root does nothing
              </h2>
              <p className="text-muted-foreground mb-4">
                Every messages.json translation service — LocalePack included — hands you a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales.zip
                </code>{" "}
                containing a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales/</code>{" "}
                directory. That shape is correct for a plain extension, where you drop it next to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>{" "}
                and are done. In Plasmo, extracting it at the project root produces a directory the
                bundler ignores.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">
                What you get if you unzip at the root — nothing happens:
              </p>
              <CodeBlock>{`my-plasmo-extension/
├── _locales/              ← ignored by Plasmo
│   ├── de/
│   │   └── messages.json
│   ├── en/
│   │   └── messages.json
│   └── fr/
│       └── messages.json
├── package.json
├── popup.tsx
└── tsconfig.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                What it should look like — extract the ZIP&rsquo;s contents into locales/:
              </p>
              <CodeBlock>{`my-plasmo-extension/
├── locales/               ← Plasmo reads this
│   ├── de/
│   │   └── messages.json
│   ├── en/
│   │   └── messages.json
│   └── fr/
│       └── messages.json
├── package.json
├── popup.tsx
└── tsconfig.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                Or, if you prefer the underscore convention, under assets/:
              </p>
              <CodeBlock>{`my-plasmo-extension/
├── assets/
│   └── _locales/          ← also read by Plasmo
│       ├── de/
│       │   └── messages.json
│       ├── en/
│       │   └── messages.json
│       └── fr/
│           └── messages.json
├── package.json
└── popup.tsx`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The per-locale folder names are unchanged in every case — they are still Chrome{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                codes with underscores, such as{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">pt_BR</code> and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">zh_CN</code>.
                Only the parent directory moves. See{" "}
                <Link
                  href="/guides/chrome-extension-i18n-locales-structure"
                  className="text-foreground underline underline-offset-4 hover:no-underline"
                >
                  the _locales structure guide
                </Link>{" "}
                for the full list of valid codes.
              </p>
              <Callout type="info">
                Pick one of the three locations and use only that one. Splitting locales across,
                say,{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">locales/</code>{" "}
                and{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  assets/locales/
                </code>{" "}
                is exactly what the documentation warns against when it says to pick one and stick
                to it.
              </Callout>
            </section>

            {/* Section 3 — default_locale */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                default_locale lives in package.json
              </h2>
              <p className="text-muted-foreground mb-4">
                The second thing that trips people up: there is no{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>{" "}
                to edit. Plasmo generates the manifest, and manifest fields are declared in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  package.json
                </code>{" "}
                under the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">manifest</code>{" "}
                key.
              </p>
              <CodeBlock>{`{
  "manifest": {
    "default_locale": "en"
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Everything you know about{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                from plain extension development still applies to the generated manifest — it is the
                same field, just declared somewhere else. If you have not hit its validation rules
                before, they are catalogued in{" "}
                <Link
                  href="/guides/default-locale-rules-and-errors"
                  className="text-foreground underline underline-offset-4 hover:no-underline"
                >
                  default_locale: rules and common errors
                </Link>
                .
              </p>
            </section>

            {/* Section 4 — alphabetical default */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The alphabetical-default trap
              </h2>
              <p className="text-muted-foreground mb-4">
                This one is genuinely dangerous, because it fails silently and only in production.
                The Plasmo documentation states it plainly:
              </p>
              <Quote>
                By default, Plasmo picks the first locale alphabetically available as default.
              </Quote>
              <p className="text-muted-foreground mt-4">
                So if you omit{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                and your project ships Arabic and English, the default locale becomes{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">ar</code> — not
                because anyone chose it, but because{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">ar</code> sorts
                before <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">en</code>.
              </p>
              <CodeBlock>{`locales/
├── ar/                    ← becomes default_locale if you omit the field
│   └── messages.json
├── de/
│   └── messages.json
└── en/                    ← what you almost certainly wanted
    └── messages.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                You will not notice this in local development if your browser is set to English:
                Chrome finds{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/en/
                </code>{" "}
                and never needs the fallback. The default locale only surfaces for users whose
                language you did not translate — who then see Arabic instead of English.
              </p>
              <Callout type="warning">
                Adding a single new locale can change your default. A project with{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">de</code> and{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">en</code>{" "}
                defaults to{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">de</code>; add{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">ar</code> later
                and the default silently becomes{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">ar</code>.
                Declaring{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                explicitly costs one line and removes the whole class of bug.
              </Callout>
            </section>

            {/* Section 5 — runtime */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Runtime: plain chrome.i18n, no wrapper
              </h2>
              <p className="text-muted-foreground mb-4">
                Plasmo does not ship an i18n helper. You call the WebExtension API directly:
              </p>
              <CodeBlock>{`chrome.i18n.getMessage("popup")`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3">
                Because there is no wrapper, every standard behaviour of the API applies unchanged:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    getMessage()
                  </code>{" "}
                  is synchronous and returns a{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">string</code>. No
                  await, no callback.
                </ListItem>
                <ListItem>
                  A missing message is not an error. Verbatim from the Chrome documentation:
                  &ldquo;If the message is missing, this method returns an empty string
                  (&lsquo;&rsquo;).&rdquo; That is why a misplaced{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">locales/</code>{" "}
                  folder shows up as blank UI rather than a thrown exception.
                </ListItem>
                <ListItem>
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    getMessage()
                  </code>{" "}
                  returns{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">undefined</code>{" "}
                  if{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    messageName
                  </code>{" "}
                  is not a string, or if there are more than 9 substitutions.
                </ListItem>
                <ListItem>
                  Unsupported locale folders are skipped rather than rejected. Verbatim: &ldquo;If
                  you use an unsupported locale, Google Chrome ignores it.&rdquo;
                </ListItem>
              </ul>
              <p className="text-muted-foreground mt-4">
                The practical consequence of the first two points together: there is no error
                anywhere in the pipeline that tells you the locale files are in the wrong place. The
                build succeeds, the API returns strings, and the strings happen to be empty.
              </p>
            </section>

            {/* Section 6 — dev server */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The dev-server watching caveat
              </h2>
              <p className="text-muted-foreground mb-4">
                Locale files are watched by the dev server only if they existed before the dev
                server started. Create a new locale folder while{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">plasmo dev</code>{" "}
                is running and nothing will pick it up.
              </p>
              <CodeBlock>{`# Adding a locale while the dev server is running:
#   1. stop the dev server
#   2. create locales/fr/messages.json
#   3. start the dev server again

plasmo dev`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                This matters most right after you drop in a translated{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                ZIP: you have just created a dozen new directories at once. Restart the dev server
                before concluding the translations are broken.
              </p>
            </section>

            {/* Section 7 — troubleshooting */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Troubleshooting</h2>
              <div className="space-y-3">
                <SymptomCard
                  symptom="My translations do not appear at all"
                  cause="The locale files are in _locales/ at the project root, which Plasmo ignores."
                  fix="Move them to locales/{lang}/messages.json (or one of the two assets/ paths) and rebuild."
                />
                <SymptomCard
                  symptom="chrome.i18n.getMessage() returns an empty string"
                  cause="The key is not present in the catalogue Chrome resolved to — either the file is in an unread location, or the key is genuinely missing."
                  fix="Confirm the file location first, then confirm the key exists in the default_locale catalogue. A missing message returns '' by design; it never throws."
                />
                <SymptomCard
                  symptom="The extension name and description are not localized"
                  cause="Manifest strings use __MSG_key__ substitution and are resolved from the default_locale catalogue only — and in Plasmo the manifest comes from package.json."
                  fix="Declare the manifest fields under the manifest key in package.json using __MSG_ syntax, and make sure the referenced keys exist in the default locale."
                />
                <SymptomCard
                  symptom="Users in untranslated languages see the wrong language"
                  cause="default_locale was omitted, so Plasmo picked the first locale alphabetically."
                  fix='Add "default_locale": "en" under the manifest key in package.json.'
                />
                <SymptomCard
                  symptom="A locale I just added is not being served"
                  cause="The folder was created after plasmo dev started, so it is not being watched."
                  fix="Restart the dev server."
                />
              </div>
              <p className="text-muted-foreground mt-4">
                For the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                mechanics behind the third row, see{" "}
                <Link
                  href="/guides/msg-key-manifest-json"
                  className="text-foreground underline underline-offset-4 hover:no-underline"
                >
                  __MSG_key__ substitution in manifest.json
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
                      <th className="text-left px-4 py-3 font-semibold">Concern</th>
                      <th className="text-left px-4 py-3 font-semibold">In Plasmo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {QUICK_REF.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs text-muted-foreground align-top">
                          {row.concern}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs align-top">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* FAQ */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Frequently asked questions</h2>
              <div className="space-y-4">
                {FAQS.map(faq => (
                  <div key={faq.question} className="border border-border rounded-lg p-4">
                    <h3 className="font-semibold text-sm mb-2">{faq.question}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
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
                    href="/guides/messages-json-format-explained"
                    className="text-foreground underline underline-offset-4 hover:no-underline"
                  >
                    The messages.json format explained
                  </Link>{" "}
                  — the file format itself, unchanged by Plasmo.
                </ListItem>
                <ListItem>
                  <Link
                    href="/guides/chrome-extension-i18n-locales-structure"
                    className="text-foreground underline underline-offset-4 hover:no-underline"
                  >
                    Chrome extension _locales structure
                  </Link>{" "}
                  — valid folder names and the lookup fallback chain.
                </ListItem>
                <ListItem>
                  <Link
                    href="/guides/default-locale-rules-and-errors"
                    className="text-foreground underline underline-offset-4 hover:no-underline"
                  >
                    default_locale: rules and common errors
                  </Link>{" "}
                  — the field Plasmo guesses for you if you omit it.
                </ListItem>
                <ListItem>
                  <Link
                    href="/guides/wxt-i18n-messages-json"
                    className="text-foreground underline underline-offset-4 hover:no-underline"
                  >
                    WXT i18n: @wxt-dev/i18n and messages.json
                  </Link>{" "}
                  — how the other popular extension framework handles the same problem.
                </ListItem>
              </ul>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Get the catalogues, drop them in locales/
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack takes your{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                , translates it once for a single payment, and returns a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                ZIP. For Plasmo, extract its contents into{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">locales/</code>{" "}
                rather than the project root. Placeholders such as{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                and <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$1</code> are
                preserved, and all 52 locale folder names are valid Chrome codes. No account, no
                subscription.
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

function Callout({ type, children }: { type: "info" | "warning"; children: React.ReactNode }) {
  const styles =
    type === "warning"
      ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200"
      : "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200";
  return (
    <div className={`border rounded-lg p-4 text-sm leading-relaxed mt-4 ${styles}`}>{children}</div>
  );
}

function Quote({ children }: { children: React.ReactNode }) {
  return (
    <blockquote className="border-l-2 border-border pl-4 italic text-muted-foreground">
      &ldquo;{children}&rdquo;
    </blockquote>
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

function SymptomCard({ symptom, cause, fix }: { symptom: string; cause: string; fix: string }) {
  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="font-semibold text-sm mb-2">{symptom}</p>
      <p className="text-sm text-muted-foreground mb-1">
        <span className="font-medium text-foreground">Cause: </span>
        {cause}
      </p>
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Fix: </span>
        {fix}
      </p>
    </div>
  );
}

const QUICK_REF = [
  { concern: "Accepted path 1", value: "locales/{lang}/messages.json" },
  { concern: "Accepted path 2", value: "assets/_locales/{lang}/messages.json" },
  { concern: "Accepted path 3", value: "assets/locales/{lang}/messages.json" },
  { concern: "NOT read", value: "_locales/{lang}/messages.json (project root)" },
  { concern: "default_locale", value: 'package.json → "manifest": { "default_locale": "en" }' },
  { concern: "If default_locale is omitted", value: "first locale alphabetically wins" },
  { concern: "Runtime lookup", value: 'chrome.i18n.getMessage("popup")' },
  { concern: "Missing message", value: 'returns "" (empty string), never throws' },
  { concern: "Dev server watching", value: "only files that existed before startup" },
  { concern: "Locale folder names", value: "unchanged Chrome codes, e.g. pt_BR, zh_CN" },
];
