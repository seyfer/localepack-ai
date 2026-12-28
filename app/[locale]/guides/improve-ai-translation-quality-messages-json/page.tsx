import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/improve-ai-translation-quality-messages-json" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "Improve AI translation quality in messages.json",
    description:
      "How to get accurate AI translations for your Chrome extension: write description fields that give the model context, define placeholders with examples, avoid string concatenation, and handle plurals, casing, and length expansion.",
    alternates,
    openGraph: {
      title: "Improve AI translation quality in messages.json",
      description:
        "Write description fields that give the model context, define placeholders with examples, avoid concatenation, and handle plurals, casing, and length expansion.",
      ...openGraphHref,
      type: "article",
    },
  };
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">{children}</code>;
}

function CodeBlock({ children }: { children: React.ReactNode }) {
  return (
    <pre className="bg-muted/50 border border-border rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed text-foreground">
      <code>{children}</code>
    </pre>
  );
}

export default async function ImproveAiTranslationQuality({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "Improve AI translation quality in messages.json",
    datePublished: "2026-07-03",
    dateModified: "2026-07-03",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "Improve AI translation quality in messages.json",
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
            <span className="text-foreground">Improve AI translation quality</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-07-03" className="text-sm text-muted-foreground block mb-4">
              July 3, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Improve AI translation quality in messages.json
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              AI translation of UI strings fails in a very specific way: the output is fluent,
              grammatical — and wrong for the button it appears on. The fix is not a better model.
              It is better input. The <Code>messages.json</Code> format already has two fields
              designed to carry translation context — <Code>description</Code> and{" "}
              <Code>placeholders</Code> — and most extensions leave them empty. This guide shows how
              to use them so a machine (or a human) translates your extension correctly on the first
              pass.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Why UI strings are the hardest text to translate
              </h2>
              <p className="text-muted-foreground mb-4">
                A novel gives a translator pages of surrounding context. A UI string gives them one
                or two words. Consider a key whose message is just <Code>Save</Code>. Is it a verb
                on a button ("save the file") or a noun in a banner ("save 20%")? In English the
                same word works for both. In German the button is <Code>Speichern</Code> and the
                discount is <Code>Sparen</Code> — two unrelated words. The model has to guess, and
                with no context, a wrong guess is fluent enough that you will not catch it until a
                user does.
              </p>
              <p className="text-muted-foreground mb-4">
                Short strings, missing part-of-speech information, and invisible placement are the
                three gaps. Everything in this guide is a way of closing them inside the file format
                you already ship.
              </p>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The description field is your context channel
              </h2>
              <p className="text-muted-foreground mb-4">
                Every entry in <Code>messages.json</Code> accepts an optional{" "}
                <Code>description</Code> field. Chrome ignores it at runtime — it exists purely to
                carry context to whoever (or whatever) translates the string. An AI translator reads
                it the same way a human would:
              </p>
              <CodeBlock>
                {`{
  "save": {
    "message": "Save",
    "description": "Button label. Verb: saves the user's current settings. Keep short."
  },
  "saveBanner": {
    "message": "Save 20% with a yearly plan",
    "description": "Marketing banner on the upgrade page. 'Save' means spend less money."
  }
}`}
              </CodeBlock>
              <p className="text-muted-foreground mb-4 mt-4">
                A good description answers three questions in one or two sentences: <em>where</em>{" "}
                does the string appear (button, tooltip, error toast, menu item), <em>what</em>{" "}
                grammatical role does it play (verb, noun, complete sentence), and are there{" "}
                <em>constraints</em> (character limit, must match a term used elsewhere, do not
                translate the product name)?
              </p>
              <CodeBlock>
                {`// Weak — restates the string, adds nothing:
"description": "The save text"

// Strong — placement, role, constraint:
"description": "Context-menu item, verb. Appears next to 'Copy' and
'Delete'. Max ~20 chars or the menu truncates."`}
              </CodeBlock>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Placeholders: name them, describe them, give an example
              </h2>
              <p className="text-muted-foreground mb-4">
                Raw <Code>$1</Code>, <Code>$2</Code> substitutions are opaque — the translator
                cannot tell what will be substituted, so they cannot pick correct grammar around it.
                Named placeholders with an <Code>example</Code> field solve both problems:
              </p>
              <CodeBlock>
                {`{
  "itemsSelected": {
    "message": "$COUNT$ items selected in $FOLDER$",
    "description": "Status bar text after multi-select.",
    "placeholders": {
      "count": {
        "content": "$1",
        "example": "3"
      },
      "folder": {
        "content": "$2",
        "example": "Downloads"
      }
    }
  }
}`}
              </CodeBlock>
              <p className="text-muted-foreground mb-4 mt-4">
                The <Code>example</Code> value tells the translation model what shape the runtime
                value takes — a number, a folder name, an email address — which changes the grammar
                it wraps around the token. Languages with case systems (German, Russian, Finnish)
                may need different prepositions or word order depending on what the placeholder
                actually is.
              </p>
              <p className="text-muted-foreground mb-4">
                Just as important: the <Code>$PLACEHOLDER$</Code> token itself must survive
                translation byte-for-byte. A translator that "helpfully" localizes{" "}
                <Code>$COUNT$</Code> to <Code>$ANZAHL$</Code> breaks the substitution silently — the
                literal token renders in your UI. This is the placeholder-preservation problem
                covered in depth in{" "}
                <Link
                  href="/guides/messages-json-format-explained"
                  className="text-foreground underline underline-offset-4 hover:text-primary transition-colors"
                >
                  messages.json format explained
                </Link>
                .
              </p>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Ship full sentences, not fragments
              </h2>
              <p className="text-muted-foreground mb-4">
                Concatenating translated fragments in code is the single most reliable way to get
                broken output, because word order is language-specific:
              </p>
              <CodeBlock>
                {`// Broken by design — word order will not survive translation:
getMessage("you_have") + count + getMessage("unread_messages")

// Correct — one key, one complete sentence, placeholder inside:
{
  "unreadCount": {
    "message": "You have $COUNT$ unread messages",
    "placeholders": {
      "count": { "content": "$1", "example": "7" }
    }
  }
}`}
              </CodeBlock>
              <p className="text-muted-foreground mb-4 mt-4">
                In Japanese the verb comes last; in German the count may move; in Arabic the whole
                sentence flows right-to-left. A complete sentence with an inline placeholder lets
                each language rearrange freely. Fragments lock every language into English word
                order.
              </p>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Three quality traps the format will not catch for you
              </h2>
              <p className="text-muted-foreground mb-4">
                <strong className="text-foreground">Plurals.</strong> <Code>chrome.i18n</Code> has
                no plural rules — one message per key, full stop. "1 items selected" is the classic
                symptom. Either write count-neutral copy ("Selected: $COUNT$"), or define separate
                keys (<Code>itemsOne</Code>, <Code>itemsMany</Code>) and pick in code. Say which
                strategy you use in the <Code>description</Code> so the translation stays
                consistent.
              </p>
              <p className="text-muted-foreground mb-4">
                <strong className="text-foreground">Casing conventions.</strong> Title Case Is An
                English Habit. German capitalizes nouns everywhere; French and Spanish use sentence
                case for UI labels. If your description says "Title case button label," a good
                translator will correctly <em>ignore</em> the English casing convention in languages
                where it looks wrong — that is a feature, not a bug.
              </p>
              <p className="text-muted-foreground mb-4">
                <strong className="text-foreground">Length expansion.</strong> German and Russian
                run 30–40% longer than English; Finnish compounds can be dramatic. If a string lives
                in a fixed-width popup, put the constraint in the description ("max ~24 chars").
                Without it, the first report you get will be a screenshot of clipped text.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Pre-translation checklist</h2>
              <div className="space-y-3">
                {[
                  "Every user-visible key has a description with placement + grammatical role",
                  "Strings with character limits state them in the description",
                  "All placeholders are named, with content and a realistic example",
                  "No sentence is assembled by concatenating separate keys in code",
                  "Count-bearing strings have an explicit plural strategy",
                  "Product names and trademarks are marked 'do not translate'",
                  "The file validates before you send it for translation",
                ].map(item => (
                  <div key={item} className="border border-border rounded-lg p-3 flex gap-3">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                      ✓
                    </span>
                    <p className="text-sm text-muted-foreground">{item}</p>
                  </div>
                ))}
              </div>
              <p className="text-muted-foreground mb-4 mt-4">
                The last point has its own guide:{" "}
                <Link
                  href="/guides/validate-messages-json"
                  className="text-foreground underline underline-offset-4 hover:text-primary transition-colors"
                >
                  validate messages.json before shipping
                </Link>{" "}
                — context improves translation quality, but only a structurally valid file
                translates at all.
              </p>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                LocalePack reads your context fields
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                When LocalePack translates your <Code>messages.json</Code>, the{" "}
                <Code>description</Code> of every entry and the <Code>example</Code> of every
                placeholder are passed to the model as translation context — so the work you put
                into them pays off directly in output quality. Placeholder tokens are preserved
                byte-for-byte across all 52 languages, and the result downloads as a ready-to-ship{" "}
                <Code>_locales</Code> ZIP. Upload once, pay once.
              </p>
              <Link
                href="/messages-json-translator"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my messages.json →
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
