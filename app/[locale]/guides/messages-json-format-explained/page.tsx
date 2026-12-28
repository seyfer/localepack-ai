import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/messages-json-format-explained" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "messages.json format explained (with placeholders)",
    description:
      "A complete reference for the WebExtension messages.json format: the message, description, and placeholders fields, $PLACEHOLDER$ syntax, $1 positional substitutions, and common mistakes to avoid.",
    alternates,
    openGraph: {
      title: "messages.json format explained (with placeholders)",
      description:
        "A complete reference for the WebExtension messages.json format: message, description, placeholders fields, $PLACEHOLDER$ syntax, and $1 positional substitutions.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function MessagesJsonFormatExplained({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "messages.json format explained (with placeholders)",
    datePublished: "2026-02-21",
    dateModified: "2026-02-21",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "messages.json format explained (with placeholders)",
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
            <span className="text-foreground">messages.json format</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-02-21" className="text-sm text-muted-foreground block mb-4">
              February 21, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              messages.json format explained (with placeholders)
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              The{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                messages.json
              </code>{" "}
              file is the core of browser extension i18n. Every Chrome, Firefox, Edge, Safari, and
              Opera extension that supports multiple languages uses this format. Here is exactly how
              it works — including the parts that trip up most developers.
            </p>
          </header>

          {/* Article body */}
          <div className="prose-content space-y-8 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">File location</h2>
              <p className="text-muted-foreground mb-4">
                Each locale gets its own{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                file inside a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder in the extension root:
              </p>
              <CodeBlock>{`my-extension/
├── manifest.json
├── _locales/
│   ├── en/
│   │   └── messages.json   ← default locale
│   ├── de/
│   │   └── messages.json
│   ├── fr/
│   │   └── messages.json
│   └── ja/
│       └── messages.json
└── ...`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                field in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>{" "}
                tells the browser which folder is the fallback when a user&rsquo;s locale is not
                available:
              </p>
              <CodeBlock>{`{
  "manifest_version": 3,
  "name": "__MSG_appName__",
  "default_locale": "en",
  ...
}`}</CodeBlock>
              <Callout type="warning">
                <strong>Rule:</strong> If a{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                directory exists, you <em>must</em> declare{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>
                . Omitting it causes the extension to be rejected by the Chrome Web Store and
                Firefox AMO.
              </Callout>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The three fields of a message entry
              </h2>
              <p className="text-muted-foreground mb-4">
                Each key in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                maps to an object with up to three fields:
              </p>
              <CodeBlock>{`{
  "appName": {
    "message": "My Extension",
    "description": "The name of the extension shown in the browser UI.",
    "placeholders": {}
  }
}`}</CodeBlock>
              <div className="space-y-5 mt-6">
                <FieldDoc
                  name="message"
                  required
                  description="The actual string that chrome.i18n.getMessage() returns. This is the only required field. It is the text shown to the user."
                />
                <FieldDoc
                  name="description"
                  required={false}
                  description="A hint for translators explaining what the string is used for. It is never shown to end users. LocalePack reads this field to give the AI more context, which improves translation accuracy."
                />
                <FieldDoc
                  name="placeholders"
                  required={false}
                  description="An object defining named dynamic values that appear in the message string. Defined placeholders survive translation untouched."
                />
              </div>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Placeholders: $PLACEHOLDER$ syntax
              </h2>
              <p className="text-muted-foreground mb-4">
                When a string contains dynamic values — a user name, a count, a URL — you define
                them as placeholders rather than embedding them literally. This prevents the AI (or
                human translator) from accidentally altering the variable name.
              </p>
              <CodeBlock>{`{
  "welcomeMessage": {
    "message": "Welcome, $USER$! You have $COUNT$ new messages.",
    "description": "Greeting shown on the dashboard after login.",
    "placeholders": {
      "user": {
        "content": "$1",
        "example": "Alice"
      },
      "count": {
        "content": "$2",
        "example": "3"
      }
    }
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-4">
                The key rules for placeholder names:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  In the{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">message</code>{" "}
                  string, placeholders are referenced as{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$NAME$</code> —
                  always uppercase with dollar signs on both sides.
                </ListItem>
                <ListItem>
                  In the{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    placeholders
                  </code>{" "}
                  object, the key is the same name but <em>lowercase</em> (e.g.{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">user</code> for{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$USER$</code>).
                </ListItem>
                <ListItem>
                  The{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">content</code>{" "}
                  field specifies how the placeholder value is supplied at runtime:{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$1</code> means
                  the first argument to{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    getMessage()
                  </code>
                  , <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$2</code> the
                  second, and so on (up to{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$9</code>).
                </ListItem>
                <ListItem>
                  The{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">example</code>{" "}
                  field is optional but helps translators understand what the placeholder
                  represents.
                </ListItem>
              </ul>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Calling getMessage() with substitutions
              </h2>
              <p className="text-muted-foreground mb-4">
                Pass substitution values as the second argument to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome.i18n.getMessage()
                </code>{" "}
                (or{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  browser.i18n.getMessage()
                </code>{" "}
                in Firefox/Safari). The second argument is an array of strings mapped to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$1</code>,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$2</code>, etc.:
              </p>
              <CodeBlock>{`// Chrome / Edge / Opera
const msg = chrome.i18n.getMessage("welcomeMessage", ["Alice", "3"]);
// → "Welcome, Alice! You have 3 new messages."

// Firefox / Safari
const msg = browser.i18n.getMessage("welcomeMessage", ["Alice", "3"]);
// → "Welcome, Alice! You have 3 new messages."`}</CodeBlock>
              <Callout type="info">
                The API accepts up to 9 substitution strings. If you need more than 9 dynamic
                values, split the message into multiple keys.
              </Callout>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Placeholders without positional substitution
              </h2>
              <p className="text-muted-foreground mb-4">
                Sometimes the placeholder value is a literal string that never changes — for
                example, a brand name or URL you want to keep in every locale. Set{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">content</code> to
                the literal string instead of{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$1</code>:
              </p>
              <CodeBlock>{`{
  "openDashboard": {
    "message": "Open $PRODUCT_NAME$ dashboard",
    "description": "Button label for the main dashboard link.",
    "placeholders": {
      "product_name": {
        "content": "LocalePack"
      }
    }
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                In this case{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  getMessage(&quot;openDashboard&quot;)
                </code>{" "}
                returns{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  &quot;Open LocalePack dashboard&quot;
                </code>{" "}
                — no substitution array needed. The brand name is baked in and safe from
                translation.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Common mistakes</h2>
              <div className="space-y-5">
                <MistakeItem
                  mistake="Translating the placeholder name"
                  detail={
                    <>
                      A translator changes{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$USER$</code>{" "}
                      to{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        $BENUTZER$
                      </code>{" "}
                      in the German file. The browser looks for a{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        benutzer
                      </code>{" "}
                      key in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        placeholders
                      </code>
                      , finds nothing, and outputs{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        $BENUTZER$
                      </code>{" "}
                      literally. Always preserve placeholder tokens verbatim. LocalePack does this
                      automatically.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Missing default_locale"
                  detail={
                    <>
                      Creating a{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        _locales
                      </code>{" "}
                      directory without declaring{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        default_locale
                      </code>{" "}
                      in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        manifest.json
                      </code>
                      . Chrome will refuse to load the extension and the Web Store will reject the
                      upload.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Using locale codes not in the allowed list"
                  detail={
                    <>
                      Chrome only accepts the locale codes listed in its documentation (e.g.{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt_BR</code>,{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">zh_CN</code>
                      ). A folder named{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        zh-Hant
                      </code>{" "}
                      or{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">pt-BR</code>{" "}
                      (hyphen instead of underscore) will be silently ignored.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Forgetting trailing comma in older JSON"
                  detail={
                    <>
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        messages.json
                      </code>{" "}
                      must be valid JSON. Trailing commas after the last key are invalid JSON and
                      will prevent the extension from loading. Use a JSON linter or validator before
                      shipping.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Duplicate keys"
                  detail={
                    <>
                      JSON parsers typically use the last value for duplicate keys, silently
                      discarding earlier ones. This makes duplicate keys hard to detect. LocalePack
                      validates your source file and flags duplicates before translation.
                    </>
                  }
                />
              </div>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Full example: a complete messages.json
              </h2>
              <CodeBlock>{`{
  "appName": {
    "message": "My Extension",
    "description": "The name of the extension shown in browser UI and the Web Store."
  },
  "appDescription": {
    "message": "Boost your productivity with one click.",
    "description": "Short description shown in browser UI and Web Store listings."
  },
  "welcomeMessage": {
    "message": "Welcome, $USER$!",
    "description": "Greeting shown after the user signs in.",
    "placeholders": {
      "user": {
        "content": "$1",
        "example": "Alice"
      }
    }
  },
  "itemCount": {
    "message": "You have $COUNT$ items in your list.",
    "description": "Status message showing how many items the user has saved.",
    "placeholders": {
      "count": {
        "content": "$1",
        "example": "5"
      }
    }
  },
  "openDocs": {
    "message": "Open $PRODUCT$ documentation",
    "description": "Link label for the documentation page.",
    "placeholders": {
      "product": {
        "content": "My Extension"
      }
    }
  }
}`}</CodeBlock>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-12">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Need to translate your messages.json into 52 languages?
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack reads your{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                , uses the{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">description</code>{" "}
                field as translation context, and preserves every{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                exactly as-is. Download a ready-to-ship{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                in minutes. Pay once, no subscription.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my messages.json →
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

// --- Small components used only in this article ---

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

function FieldDoc({
  name,
  required,
  description,
}: {
  name: string;
  required: boolean;
  description: string;
}) {
  return (
    <div className="border border-border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-1">
        <code className="text-sm font-mono font-semibold">{name}</code>
        <span
          className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${required ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
        >
          {required ? "required" : "optional"}
        </span>
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>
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

function MistakeItem({ mistake, detail }: { mistake: string; detail: React.ReactNode }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="font-semibold text-sm mb-1">{mistake}</p>
      <p className="text-sm text-muted-foreground leading-relaxed">{detail}</p>
    </div>
  );
}
