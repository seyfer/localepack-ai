import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/wxt-i18n-messages-json" as const;

const TITLE = "WXT i18n: @wxt-dev/i18n and messages.json";

const FAQS = [
  {
    question: "Does @wxt-dev/i18n replace the Chrome messages.json format?",
    answer:
      "No. @wxt-dev/i18n is a build-time layer. You author messages in YAML, JSON, JSONC, JSON5 or TOML, and the module compiles them down to standard _locales/{lang}/messages.json files. The browser still loads the plain Chrome format, so any tool that reads or writes messages.json works with a WXT extension.",
  },
  {
    question: "Can I still use browser.i18n.getMessage() in a WXT project?",
    answer:
      "Yes. Plain browser.i18n.getMessage('helloWorld') works, because the compiled output is a standard _locales catalogue. i18n.t() from the #i18n module is a typed convenience wrapper on top of the same messages.",
  },
  {
    question: "How do nested keys work in @wxt-dev/i18n?",
    answer:
      "You can nest keys in your message file and reference them with dot notation, such as i18n.t('welcome.title') or i18n.t('dialogs.confirmation.title'). The build step flattens the nesting into the flat key namespace that the Chrome messages.json format requires.",
  },
  {
    question: "How do plurals work in @wxt-dev/i18n?",
    answer:
      "Pass the count as the second argument: i18n.t('items', 0), i18n.t('items', 1), i18n.t('items', 2). Custom substitutions go in an array as the third argument, for example i18n.t('items', 2, ['Multiple']).",
  },
  {
    question: "Can I use @wxt-dev/i18n outside of a WXT project?",
    answer:
      "Yes. The @wxt-dev/i18n/build entrypoint exports parseMessagesFile, generateChromeMessagesFile and generateTypeFile, so you can run the compiler as a standalone script in any extension project and emit dist/_locales/en/messages.json yourself.",
  },
  {
    question: "Should I translate my YAML source files or the compiled _locales output?",
    answer:
      "Both work. Translating the compiled _locales/{lang}/messages.json is simpler and is what a messages.json translator consumes directly. Round-tripping the source YAML keeps the nested structure and comments intact but requires you to flatten and unflatten the keys yourself.",
  },
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: TITLE,
    description:
      "How @wxt-dev/i18n compiles YAML, JSON5 and TOML messages into standard _locales/{lang}/messages.json — setup, nested keys, plurals, and translation.",
    alternates,
    openGraph: {
      title: TITLE,
      description:
        "How @wxt-dev/i18n compiles your message files into standard Chrome messages.json — setup, nested keys, plurals, substitutions and translation workflow.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function WxtI18nMessagesJson({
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
            <span className="text-foreground">WXT i18n</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-08-08" className="text-sm text-muted-foreground block mb-4">
              August 8, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{TITLE}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                @wxt-dev/i18n
              </code>{" "}
              gives you nicer authoring formats, nested keys, plurals and TypeScript types — but the
              thing it ships to the browser is still an ordinary{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                _locales/{"{lang}"}/messages.json
              </code>{" "}
              tree. That single fact decides how you translate a WXT extension.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What @wxt-dev/i18n actually is
              </h2>
              <p className="text-muted-foreground mb-4">
                It is a build-time layer, not a runtime i18n engine. You author messages in a format
                that is pleasant to edit; the module compiles them into the flat Chrome catalogue
                format at build time. Nothing about the extension&rsquo;s loading behaviour changes
                — the browser reads the same{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                files it has read since Manifest V2.
              </p>
              <CodeBlock>{`Authoring                 Build step                 Shipped output
─────────────────────     ──────────────────────     ──────────────────────────
locales/en.yml        →   @wxt-dev/i18n module   →   _locales/en/messages.json
locales/de.yml        →   (WXT build)            →   _locales/de/messages.json
locales/fr.yml        →                          →   _locales/fr/messages.json

The right-hand column is the plain Chrome format.`}</CodeBlock>
              <Callout type="info">
                This is the practical takeaway for anyone choosing a translation workflow: because
                the output is the standard Chrome format,{" "}
                <strong>anything that translates messages.json works with WXT</strong>. You are not
                locked into a WXT-specific pipeline, and you do not need a tool that understands
                YAML to localize a WXT extension.
              </Callout>
              <p className="text-muted-foreground mt-4">
                If you have not met the target format yet, read{" "}
                <Link
                  href="/guides/messages-json-format-explained"
                  className="text-foreground underline underline-offset-4 hover:no-underline"
                >
                  the messages.json format explained
                </Link>{" "}
                first — everything WXT emits obeys those rules.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Setup</h2>
              <p className="text-muted-foreground mb-4">
                Two things are needed: register the module in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  wxt.config.ts
                </code>{" "}
                and declare{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                in the manifest block.
              </p>
              <CodeBlock>{`// wxt.config.ts
export default defineConfig({
  modules: ['@wxt-dev/i18n/module'],
  manifest: {
    default_locale: 'en',
  },
});`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                is not a WXT invention — it is the standard manifest field, and the standard rules
                apply to it. WXT writes it straight into the generated manifest. If you get it
                wrong, you get the ordinary Chrome load errors, which are catalogued in{" "}
                <Link
                  href="/guides/default-locale-rules-and-errors"
                  className="text-foreground underline underline-offset-4 hover:no-underline"
                >
                  default_locale: rules and common errors
                </Link>
                .
              </p>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Authoring formats: YAML, JSON, JSONC, JSON5, TOML
              </h2>
              <p className="text-muted-foreground mb-4">
                Message files can be written in any of five formats. All five compile to the same
                output, so the choice is purely about authoring ergonomics.
              </p>
              <div className="space-y-3">
                <FormatCard
                  format="YAML"
                  note="The common default. Supports comments, needs no quoting or braces, and nests cleanly — which matters because nested keys are a headline feature."
                />
                <FormatCard
                  format="JSON"
                  note="Zero new tooling, but no comments and heavy punctuation for deeply nested catalogues."
                />
                <FormatCard
                  format="JSONC"
                  note="JSON with comments. A reasonable middle ground if you want translator notes next to keys but do not want YAML."
                />
                <FormatCard
                  format="JSON5"
                  note="Unquoted keys, trailing commas, comments. Less common in extension projects but supported."
                />
                <FormatCard
                  format="TOML"
                  note="Supported. Rarely chosen for message catalogues because deep nesting is verbose in TOML table syntax."
                />
              </div>
              <p className="text-muted-foreground mt-4">
                Most teams land on YAML for the same two reasons they land on it for{" "}
                <Link
                  href="/guides/vue-i18n-locale-files-json-yaml-plurals"
                  className="text-foreground underline underline-offset-4 hover:no-underline"
                >
                  Vue I18n locale files
                </Link>
                : comments survive code review, and indentation reads better than nested braces when
                a catalogue grows past a hundred keys.
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                i18n.t() vs browser.i18n.getMessage()
              </h2>
              <p className="text-muted-foreground mb-4">
                Both work, in the same project, at the same time. The module&rsquo;s{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">i18n.t()</code>{" "}
                reads from the very same compiled catalogue that{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  browser.i18n.getMessage()
                </code>{" "}
                reads.
              </p>
              <CodeBlock>{`// The WXT helper — imported from the #i18n virtual module
import { i18n } from '#i18n';

i18n.t('helloWorld');

// The plain WebExtension API — works too
browser.i18n.getMessage('helloWorld');`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Prefer{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">i18n.t()</code>{" "}
                in new code — it is what gives you typed keys and the plural API below. Keep{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  browser.i18n.getMessage()
                </code>{" "}
                in mind when you are porting an existing extension to WXT: your old call sites do
                not have to be rewritten in one pass.
              </p>
              <Callout type="info">
                Because the runtime is the standard{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">i18n</code> API,
                all the standard behaviour applies — including the lookup fallback chain and the
                fact that a missing message resolves to an empty string rather than throwing. See{" "}
                <Link
                  href="/guides/chrome-extension-i18n-locales-structure"
                  className="text-foreground underline underline-offset-4 hover:no-underline"
                >
                  the _locales structure guide
                </Link>{" "}
                for the details.
              </Callout>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Nested keys and how they flatten
              </h2>
              <p className="text-muted-foreground mb-4">
                The Chrome format has one flat namespace: every key in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                is a top-level property. WXT lets you nest at authoring time and reach the values
                with dot notation.
              </p>
              <CodeBlock>{`# locales/en.yml
welcome:
  title: Welcome to the extension
  subtitle: Let us get you set up

dialogs:
  confirmation:
    title: Are you sure?`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">Call sites:</p>
              <CodeBlock>{`i18n.t('welcome.title');
i18n.t('dialogs.confirmation.title');`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The nesting is an authoring convenience only. After the build step the catalogue is
                flat, exactly as the format requires — the dotted path becomes the key. This is
                worth internalising before you hand files to a translation tool: the tool sees flat
                keys, not your YAML tree.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Plurals</h2>
              <p className="text-muted-foreground mb-4">
                Plurals are addressed by passing the count as the second argument to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">i18n.t()</code>.
              </p>
              <CodeBlock>{`i18n.t('items', 0);   // zero form
i18n.t('items', 1);   // singular form
i18n.t('items', 2);   // plural form`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3">
                Custom substitutions are supplied as an array in the third argument, so count
                selection and substitution are independent:
              </p>
              <CodeBlock>{`i18n.t('items', 2, ['Multiple']);`}</CodeBlock>
              <Callout type="warning">
                This plural selection happens on the WXT side of the boundary. The compiled Chrome
                catalogue has no plural concept of its own — it stores strings and{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">$1</code>-style
                placeholders. If you translate the compiled output rather than the source, treat
                each plural form as its own string and keep them all populated. Compare with{" "}
                <Link
                  href="/guides/i18next-json-format-namespaces-plurals"
                  className="text-foreground underline underline-offset-4 hover:no-underline"
                >
                  how i18next handles plurals
                </Link>
                , where the suffix convention is part of the wire format itself.
              </Callout>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Substitutions and the $$ escape
              </h2>
              <p className="text-muted-foreground mb-4">
                Substitutions use the standard positional tokens{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$1</code> through{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$9</code> — the
                same tokens the Chrome format uses, because that is what the compiled file contains.
              </p>
              <p className="text-muted-foreground mb-3">
                To print a literal dollar sign, double it:
              </p>
              <div className="space-y-3">
                <ComparisonRow
                  wrong={"Total: $5"}
                  right={"Total: $$5"}
                  note="A single $ followed by content is parsed as a substitution token. Double it to emit a literal $."
                />
              </div>
              <Callout type="warning">
                This is the number-one silent corruption in machine-translated extension catalogues:
                a translator that does not know the format rewrites{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">$1</code> as{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">$ 1</code>, or
                collapses a{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">$$</code> escape
                back to a single{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">$</code>. Both
                changes compile without error and only surface as broken strings at runtime. Run{" "}
                <Link
                  href="/guides/validate-messages-json"
                  className="text-foreground underline underline-offset-4 hover:no-underline"
                >
                  a validation pass
                </Link>{" "}
                over translated output before you ship it.
              </Callout>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Type safety</h2>
              <p className="text-muted-foreground mb-4">
                WXT generates a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  wxt-i18n-structure.d.ts
                </code>{" "}
                describing your catalogue, and you instantiate the helper against it:
              </p>
              <CodeBlock>{`createI18n<WxtI18nStructure>();`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                With that in place, a typo in a key is a compile error rather than an empty string
                in the UI — which is the more useful half of what the module buys you, given that
                the runtime API returns{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  &quot;&quot;
                </code>{" "}
                for a missing message and never throws.
              </p>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Using the compiler outside WXT
              </h2>
              <p className="text-muted-foreground mb-4">
                The build API is published separately at{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  @wxt-dev/i18n/build
                </code>
                , so you can get the YAML-to-messages.json compilation in a project that does not
                use WXT at all. It exports{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  parseMessagesFile
                </code>
                ,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  generateChromeMessagesFile
                </code>{" "}
                and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  generateTypeFile
                </code>
                .
              </p>
              <CodeBlock>{`import {
  parseMessagesFile,
  generateChromeMessagesFile,
  generateTypeFile,
} from '@wxt-dev/i18n/build';

const messages = await parseMessagesFile('path/locales/en.yml');

await generateChromeMessagesFile('dist/_locales/en/messages.json', messages);
await generateTypeFile('path/i18n-structure.d.ts', messages);`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Note the output path:{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  dist/_locales/en/messages.json
                </code>
                . That is the real deliverable — a normal Chrome catalogue at a normal Chrome path.
                If you are on a different framework, this is the escape hatch that lets you keep
                YAML authoring without adopting WXT wholesale.
              </p>
            </section>

            {/* Section 10 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Translating a WXT project</h2>
              <p className="text-muted-foreground mb-4">
                There are exactly two places you can hand off for translation, and the right choice
                depends on whether you value structure or simplicity.
              </p>

              <div className="space-y-4">
                <OptionCard
                  label="Option A — translate the compiled _locales output"
                  pros={[
                    "It is the plain Chrome format, so every messages.json tool reads it directly with no adapter.",
                    "Keys are already flat, which is what translation tooling expects.",
                    "The translated files can be dropped straight into a build output or committed as pre-built locales.",
                  ]}
                  cons={[
                    "You lose the nested structure and any comments that lived in the YAML source.",
                    "Re-running the build regenerates the default locale, so you need a convention for where translated locales live.",
                  ]}
                />
                <OptionCard
                  label="Option B — round-trip the source message files"
                  pros={[
                    "Nested structure and comments survive, so the source of truth stays readable.",
                    "Translations sit next to the code in the same format the team already edits.",
                  ]}
                  cons={[
                    "You must flatten to dotted keys before sending to a messages.json tool and unflatten on the way back.",
                    "Fewer tools accept YAML message catalogues directly, so you are more likely to write glue code.",
                  ]}
                />
              </div>

              <p className="text-muted-foreground mt-4">
                A pragmatic middle path most teams end up with: keep{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  locales/en.yml
                </code>{" "}
                as the hand-edited source of truth, build once to produce{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/en/messages.json
                </code>
                , translate <em>that</em> file, and commit the resulting non-English catalogues as
                build inputs. English stays pleasant to edit; the translated locales stay in the
                format every tool already understands.
              </p>

              <Callout type="info">
                Whichever option you pick, the invariant is the same:{" "}
                <strong>the browser only ever sees the flat Chrome catalogue</strong>. If the
                shipped{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  _locales/de/messages.json
                </code>{" "}
                is correct, it does not matter which side of the build step the translation happened
                on.
              </Callout>
            </section>

            {/* Section 11 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Quick reference</h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Concern</th>
                      <th className="text-left px-4 py-3 font-semibold">In WXT</th>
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
                  — the format WXT compiles down to.
                </ListItem>
                <ListItem>
                  <Link
                    href="/guides/chrome-extension-i18n-locales-structure"
                    className="text-foreground underline underline-offset-4 hover:no-underline"
                  >
                    Chrome extension _locales structure
                  </Link>{" "}
                  — folder names, lookup order and fallbacks.
                </ListItem>
                <ListItem>
                  <Link
                    href="/guides/default-locale-rules-and-errors"
                    className="text-foreground underline underline-offset-4 hover:no-underline"
                  >
                    default_locale: rules and common errors
                  </Link>{" "}
                  — the manifest field WXT writes for you.
                </ListItem>
                <ListItem>
                  <Link
                    href="/guides/plasmo-i18n-locales"
                    className="text-foreground underline underline-offset-4 hover:no-underline"
                  >
                    Plasmo i18n: the locales/ folder gotcha
                  </Link>{" "}
                  — the same problem in the other popular extension framework.
                </ListItem>
              </ul>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Translate the file WXT already produces
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Because WXT compiles to standard{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                , LocalePack works with a WXT project out of the box: upload the compiled catalogue,
                pay once, download a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                ZIP. Placeholders such as{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                and <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$1</code> are
                preserved, and all 52 locales are valid Chrome{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                folder names. No account, no subscription.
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

function ListItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="text-muted-foreground mt-1 shrink-0">•</span>
      <span>{children}</span>
    </li>
  );
}

function FormatCard({ format, note }: { format: string; note: string }) {
  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="font-semibold text-sm mb-1 font-mono">{format}</p>
      <p className="text-sm text-muted-foreground">{note}</p>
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

function OptionCard({ label, pros, cons }: { label: string; pros: string[]; cons: string[] }) {
  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <p className="font-semibold text-sm mb-3">{label}</p>
      <ul className="space-y-1.5 mb-3">
        {pros.map(item => (
          <li key={item} className="flex gap-2 text-sm text-muted-foreground">
            <span className="text-green-500 text-xs font-bold shrink-0 mt-1">✓</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <ul className="space-y-1.5">
        {cons.map(item => (
          <li key={item} className="flex gap-2 text-sm text-muted-foreground">
            <span className="text-amber-500 text-xs font-bold shrink-0 mt-1">!</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const QUICK_REF = [
  { concern: "Module registration", value: "modules: ['@wxt-dev/i18n/module']" },
  { concern: "Default locale", value: "manifest: { default_locale: 'en' }" },
  { concern: "Helper import", value: "import { i18n } from '#i18n'" },
  { concern: "Simple lookup", value: "i18n.t('helloWorld')" },
  { concern: "Nested lookup", value: "i18n.t('dialogs.confirmation.title')" },
  { concern: "Plural lookup", value: "i18n.t('items', 2)" },
  { concern: "Plural + substitution", value: "i18n.t('items', 2, ['Multiple'])" },
  { concern: "Plain WebExtension API", value: "browser.i18n.getMessage('helloWorld')" },
  { concern: "Substitution tokens", value: "$1 … $9 (literal $ is written $$)" },
  { concern: "Authoring formats", value: "YAML, JSON, JSONC, JSON5, TOML" },
  { concern: "Typed keys", value: "createI18n<WxtI18nStructure>()" },
  { concern: "Standalone compiler", value: "@wxt-dev/i18n/build" },
  { concern: "Compiled output", value: "_locales/{lang}/messages.json" },
];
