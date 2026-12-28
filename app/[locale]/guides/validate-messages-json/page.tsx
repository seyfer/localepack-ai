import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/validate-messages-json" as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: "Validate messages.json before shipping",
    description:
      "How to validate messages.json files before publishing your extension: required fields, missing keys across locales, malformed placeholder syntax, JSON errors, and how to catch all of them before your users do.",
    alternates,
    openGraph: {
      title: "Validate messages.json before shipping",
      description:
        "How to validate messages.json files before publishing your extension: required fields, missing keys, malformed placeholder syntax, and JSON errors.",
      ...openGraphHref,
      type: "article",
    },
  };
}
export default async function ValidateMessagesJson({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articleJsonLd = buildGuideArticleJsonLd({
    locale,
    articlePath: ARTICLE_PATH,
    headline: "Validate messages.json before shipping",
    datePublished: "2026-03-06",
    dateModified: "2026-03-06",
  });

  const breadcrumbList = generateBlogArticleBreadcrumbList(
    "Validate messages.json before shipping",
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
            <span className="text-foreground">Validate messages.json</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-03-06" className="text-sm text-muted-foreground block mb-4">
              March 6, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Validate messages.json before shipping
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              A single error in any{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                messages.json
              </code>{" "}
              file — a missing comma, a wrong placeholder name, a key that exists in English but not
              in German — can silently break your extension for an entire locale. None of these
              errors throw at runtime; Chrome and Firefox just return empty strings or fall back
              silently. Here is how to catch every class of error before your users do.
            </p>
          </header>

          <div className="space-y-10 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Why validation is easy to skip — and why you shouldn&rsquo;t
              </h2>
              <p className="text-muted-foreground mb-4">
                Most i18n bugs in browser extensions are <em>silent</em>. The extension loads, the
                UI renders, and everything looks fine — until a German-speaking user opens the popup
                and sees an empty button label. Or a Japanese user gets an English string where the
                translated one should appear. Or the Chrome Web Store rejects your upload because a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                in your manifest references a key that doesn&rsquo;t exist in your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                file.
              </p>
              <p className="text-muted-foreground mb-4">
                There are four distinct categories of{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                errors, each with different failure modes:
              </p>
              <div className="space-y-3">
                <CategoryCard
                  number={1}
                  title="JSON syntax errors"
                  description="Trailing commas, unescaped quotes, or missing braces prevent the entire locale from loading."
                  severity="hard"
                />
                <CategoryCard
                  number={2}
                  title="Missing required fields"
                  description="Every message entry must have a message field. Missing it causes getMessage() to return an empty string."
                  severity="silent"
                />
                <CategoryCard
                  number={3}
                  title="Missing keys across locales"
                  description="A key in your default locale that is absent from a translated locale silently falls back to English."
                  severity="silent"
                />
                <CategoryCard
                  number={4}
                  title="Malformed placeholder syntax"
                  description="A renamed or dropped $PLACEHOLDER$ token causes the substitution to disappear entirely from the UI."
                  severity="silent"
                />
              </div>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">1. JSON syntax errors</h2>
              <p className="text-muted-foreground mb-4">
                This is the only class of error that fails loudly.{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                must be valid JSON — no trailing commas, no comments, no single-quoted strings. A
                syntax error in any locale file prevents the entire locale from loading. Chrome and
                Firefox silently fall back to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                when a locale file is broken, so the user gets English strings with no indication
                that something is wrong.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">
                Common syntax mistakes:
              </p>
              <CodeBlock>{`// ✗ Trailing comma after the last key
{
  "appName": {
    "message": "My Extension"
  },   ← remove this comma
}

// ✗ Unescaped double quote inside a string
{
  "tooltip": {
    "message": "Click \\"here\\" to continue"   ← must escape with backslash
  }
}

// ✗ Single-quoted strings (not valid JSON)
{
  'appName': {
    'message': 'My Extension'   ← JSON requires double quotes
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                How to catch them:
              </p>
              <CodeBlock>{`# Node.js — parse each locale file
node -e "JSON.parse(require('fs').readFileSync('_locales/de/messages.json','utf8'))"

# Shell — check all locale files at once
for f in _locales/*/messages.json; do
  node -e "JSON.parse(require('fs').readFileSync('$f','utf8'))" && echo "OK: $f" || echo "ERROR: $f"
done`}</CodeBlock>
              <Callout type="info">
                Add this check as a pre-build or pre-publish step. If the command exits non-zero,
                the build fails before anything reaches the Chrome Web Store or AMO.
              </Callout>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">2. Missing required fields</h2>
              <p className="text-muted-foreground mb-4">
                Each entry in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                must have a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">message</code>{" "}
                field. If the field is absent,{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  getMessage()
                </code>{" "}
                returns an empty string — not an error — for every call using that key.
              </p>
              <CodeBlock>{`// ✗ Missing message field — getMessage("appName") returns ""
{
  "appName": {
    "description": "The extension name"
  }
}

// ✓ Correct
{
  "appName": {
    "message": "My Extension",
    "description": "The extension name"
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3">
                Validate all entries have a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">message</code>{" "}
                field with a script:
              </p>
              <CodeBlock>{`// validate-messages.mjs
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const localesDir = "_locales";
let hasErrors = false;

for (const locale of readdirSync(localesDir)) {
  const filePath = join(localesDir, locale, "messages.json");
  const messages = JSON.parse(readFileSync(filePath, "utf8"));

  for (const [key, value] of Object.entries(messages)) {
    if (!value.message && value.message !== "") {
      console.error(\`[\${locale}] "\${key}" is missing the "message" field\`);
      hasErrors = true;
    }
  }
}

if (hasErrors) process.exit(1);
else console.log("All message fields present ✓");`}</CodeBlock>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                3. Missing keys across locales
              </h2>
              <p className="text-muted-foreground mb-4">
                This is the most common production bug in localized extensions. Your source file
                (the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                messages.json) has 40 keys. A translated file has 37. The 3 missing keys silently
                fall back to English. No error, no warning — your German users just see 3 English
                strings.
              </p>
              <p className="text-muted-foreground mb-4">
                The reverse also matters: extra keys in a translated file that don&rsquo;t exist in
                the source are dead weight — they can never be reached and make the file harder to
                maintain.
              </p>
              <CodeBlock>{`// validate-keys.mjs — check all locales against the default
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DEFAULT_LOCALE = "en"; // change to your default_locale value
const localesDir = "_locales";

const sourceFile = join(localesDir, DEFAULT_LOCALE, "messages.json");
const sourceKeys = new Set(Object.keys(JSON.parse(readFileSync(sourceFile, "utf8"))));

let hasErrors = false;

for (const locale of readdirSync(localesDir)) {
  if (locale === DEFAULT_LOCALE) continue;

  const filePath = join(localesDir, locale, "messages.json");
  const translatedKeys = new Set(Object.keys(JSON.parse(readFileSync(filePath, "utf8"))));

  // Keys in source but missing from translation
  for (const key of sourceKeys) {
    if (!translatedKeys.has(key)) {
      console.error(\`[\${locale}] missing key: "\${key}"\`);
      hasErrors = true;
    }
  }

  // Keys in translation not in source (orphaned)
  for (const key of translatedKeys) {
    if (!sourceKeys.has(key)) {
      console.warn(\`[\${locale}] extra key (not in source): "\${key}"\`);
    }
  }
}

if (hasErrors) process.exit(1);
else console.log("All locale keys match ✓");`}</CodeBlock>
              <Callout type="warning">
                Run this script after every translation update. A new key added to the source file
                must be present in every locale file before shipping. Missing keys only show up when
                a user with that specific locale opens your extension — not in your own testing if
                you develop in English.
              </Callout>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                4. Malformed placeholder syntax
              </h2>
              <p className="text-muted-foreground mb-4">
                Placeholders are the trickiest part of{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                to validate. The format requires that every{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">$NAME$</code>{" "}
                token in the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">message</code>{" "}
                string has a matching lowercase key in the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  placeholders
                </code>{" "}
                object, and each placeholder must have a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">content</code>{" "}
                field. See{" "}
                <Link
                  href="/guides/messages-json-format-explained"
                  className="text-primary hover:underline"
                >
                  messages.json format explained
                </Link>{" "}
                for the full placeholder reference.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">
                The four placeholder mistakes that cause silent failures:
              </p>
              <div className="space-y-4">
                <MistakeItem
                  mistake="Token in message with no matching placeholder definition"
                  detail={
                    <>
                      If{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$USER$</code>{" "}
                      appears in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        message
                      </code>{" "}
                      but there is no{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">user</code>{" "}
                      key in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        placeholders
                      </code>
                      , Chrome outputs the literal string{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$USER$</code>{" "}
                      in the UI.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Placeholder definition with no matching token in message"
                  detail="A placeholder entry defined in the placeholders object but never used in the message string is harmless but should be treated as a warning — it's likely a copy-paste leftover."
                />
                <MistakeItem
                  mistake="Placeholder renamed by a translator"
                  detail={
                    <>
                      A translator changes{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$USER$</code>{" "}
                      to{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        $BENUTZER$
                      </code>{" "}
                      in the German file. The browser now looks for a{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        benutzer
                      </code>{" "}
                      key, finds nothing, and outputs the literal token.
                    </>
                  }
                />
                <MistakeItem
                  mistake="Missing content field in a placeholder definition"
                  detail={
                    <>
                      Each entry in{" "}
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                        placeholders
                      </code>{" "}
                      must have a{" "}
                      <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                        content
                      </code>{" "}
                      field specifying the positional argument (
                      <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$1</code>) or
                      a literal value. Without it, the token always resolves to an empty string.
                    </>
                  }
                />
              </div>
              <p className="text-muted-foreground mt-5 mb-3 font-medium text-sm">
                Script to validate placeholder consistency:
              </p>
              <CodeBlock>{`// validate-placeholders.mjs
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const localesDir = "_locales";
const TOKEN_RE = /\\$([A-Z0-9_]+)\\$/g;
let hasErrors = false;

for (const locale of readdirSync(localesDir)) {
  const filePath = join(localesDir, locale, "messages.json");
  const messages = JSON.parse(readFileSync(filePath, "utf8"));

  for (const [key, entry] of Object.entries(messages)) {
    if (!entry.message) continue;

    const tokensInMessage = [...entry.message.matchAll(TOKEN_RE)].map(m => m[1].toLowerCase());
    const definedPlaceholders = Object.keys(entry.placeholders ?? {});

    for (const token of tokensInMessage) {
      if (!definedPlaceholders.includes(token)) {
        console.error(\`[\${locale}] "\${key}": token $\${token.toUpperCase()}$ has no placeholder definition\`);
        hasErrors = true;
      }
    }

    for (const placeholder of definedPlaceholders) {
      if (!tokensInMessage.includes(placeholder)) {
        console.warn(\`[\${locale}] "\${key}": placeholder "\${placeholder}" defined but not used in message\`);
      }
    }

    for (const [name, def] of Object.entries(entry.placeholders ?? {})) {
      if (!def.content) {
        console.error(\`[\${locale}] "\${key}": placeholder "\${name}" is missing the "content" field\`);
        hasErrors = true;
      }
    }
  }
}

if (hasErrors) process.exit(1);
else console.log("All placeholders valid ✓");`}</CodeBlock>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                5. Manifest errors caused by messages.json
              </h2>
              <p className="text-muted-foreground mb-4">
                Your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>{" "}
                can reference keys from{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                via the{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                syntax. If any referenced key is missing from your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                file, the Chrome Web Store will reject the upload. See{" "}
                <Link
                  href="/guides/default-locale-rules-and-errors"
                  className="text-primary hover:underline"
                >
                  default_locale rules and common errors
                </Link>{" "}
                for the full error list.
              </p>
              <div className="space-y-3">
                <ErrorRow
                  error="__MSG_appName__ in manifest but no appName key in default_locale"
                  result="Chrome Web Store rejects upload: key not found in catalog"
                />
                <ErrorRow
                  error="_locales/ exists but default_locale missing from manifest"
                  result='Extension fails to load: "default_locale is required"'
                />
                <ErrorRow
                  error="default_locale value uses a hyphen (e.g. en-US)"
                  result='Extension fails to load: "Invalid locale code"'
                />
                <ErrorRow
                  error="default_locale folder absent from _locales/"
                  result='Extension fails to load: "Catalog file is missing"'
                />
              </div>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                Check that all{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                references in the manifest exist in your source file:
              </p>
              <CodeBlock>{`// validate-manifest-keys.mjs
import { readFileSync } from "node:fs";
import { join } from "node:path";

const manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
const defaultLocale = manifest.default_locale;

if (!defaultLocale) {
  console.log("No default_locale — skipping manifest key check");
  process.exit(0);
}

const sourceFile = join("_locales", defaultLocale, "messages.json");
const sourceKeys = new Set(Object.keys(JSON.parse(readFileSync(sourceFile, "utf8"))));

const manifestStr = JSON.stringify(manifest);
const MSG_RE = /__MSG_([A-Za-z0-9_@]+)__/g;
let hasErrors = false;

for (const [, key] of manifestStr.matchAll(MSG_RE)) {
  if (!sourceKeys.has(key)) {
    console.error(\`manifest.json: __MSG_\${key}__ not found in \${defaultLocale}/messages.json\`);
    hasErrors = true;
  }
}

if (hasErrors) process.exit(1);
else console.log("All manifest __MSG_ references are valid ✓");`}</CodeBlock>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">6. Duplicate keys</h2>
              <p className="text-muted-foreground mb-4">
                JSON parsers handle duplicate keys by keeping the last value and silently discarding
                earlier ones. A file with a duplicate key is valid JSON and will parse without error
                — but the first definition is invisible at runtime.
              </p>
              <CodeBlock>{`// ✗ Duplicate key — only "Something Else" is ever returned
{
  "appName": { "message": "My Extension" },
  "appName": { "message": "Something Else" }
}

// Check for duplicates in all locale files
// validate-duplicates.mjs
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function findDuplicateKeys(jsonStr) {
  const seen = new Set();
  const duplicates = [];
  for (const [, key] of jsonStr.matchAll(/"([^"]+)"\\s*:/g)) {
    if (seen.has(key)) duplicates.push(key);
    seen.add(key);
  }
  return duplicates;
}

let hasErrors = false;

for (const locale of readdirSync("_locales")) {
  const filePath = join("_locales", locale, "messages.json");
  const content = readFileSync(filePath, "utf8");
  const dups = findDuplicateKeys(content);

  if (dups.length > 0) {
    console.error(\`[\${locale}] duplicate keys: \${dups.join(", ")}\`);
    hasErrors = true;
  }
}

if (hasErrors) process.exit(1);
else console.log("No duplicate keys ✓");`}</CodeBlock>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Putting it all together: a complete validation pipeline
              </h2>
              <p className="text-muted-foreground mb-4">
                Run all checks in sequence as part of your build. Add a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">prebuild</code>{" "}
                script so any CI pipeline or pre-publish hook catches them automatically:
              </p>
              <CodeBlock>{`// package.json
{
  "scripts": {
    "validate:json":         "node validate-messages.mjs",
    "validate:keys":         "node validate-keys.mjs",
    "validate:placeholders": "node validate-placeholders.mjs",
    "validate:manifest":     "node validate-manifest-keys.mjs",
    "validate:duplicates":   "node validate-duplicates.mjs",
    "validate": "npm run validate:json && npm run validate:keys && npm run validate:placeholders && npm run validate:manifest && npm run validate:duplicates",
    "prebuild": "npm run validate"
  }
}`}</CodeBlock>
              <Callout type="info">
                With{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">prebuild</code>{" "}
                set, running{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  npm run build
                </code>{" "}
                automatically validates all locale files first. A failed validation exits non-zero
                and stops the build before anything is packaged or uploaded.
              </Callout>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Quick validation checklist before every release
              </h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Check</th>
                      <th className="text-left px-4 py-3 font-semibold">Failure mode</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CHECKLIST.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 text-xs text-muted-foreground">{row.check}</td>
                        <td className="px-4 py-3 text-xs font-mono text-muted-foreground">
                          {row.failure}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* CTA */}
            <section className="border border-border rounded-xl p-6 bg-card mt-4">
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Let LocalePack validate for you
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                LocalePack validates your source{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                on upload — catching JSON errors, missing{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">message</code>{" "}
                fields, and malformed placeholders before translation begins. The output ZIP
                preserves every{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                token exactly, so translated files pass placeholder validation automatically. Upload
                once, pay once, download a ready{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                ZIP.
              </p>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-foreground text-background text-sm font-medium px-4 py-2 hover:bg-primary transition-colors"
              >
                Translate my validated messages.json →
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

function MistakeItem({ mistake, detail }: { mistake: string; detail: React.ReactNode }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="font-semibold text-sm mb-1">{mistake}</p>
      <div className="text-sm text-muted-foreground leading-relaxed">{detail}</div>
    </div>
  );
}

function CategoryCard({
  number,
  title,
  description,
  severity,
}: {
  number: number;
  title: string;
  description: string;
  severity: "hard" | "silent";
}) {
  return (
    <div className="border border-border rounded-lg p-4 flex gap-4">
      <span className="shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
        {number}
      </span>
      <div>
        <div className="flex items-center gap-2 mb-1">
          <p className="font-semibold text-sm">{title}</p>
          <span
            className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
              severity === "hard"
                ? "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400"
                : "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400"
            }`}
          >
            {severity === "hard" ? "fails loudly" : "silent failure"}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function ErrorRow({ error, result }: { error: string; result: string }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <p className="text-sm font-mono text-muted-foreground mb-1">{error}</p>
      <p className="text-xs text-red-700 dark:text-red-400">{result}</p>
    </div>
  );
}

const CHECKLIST = [
  {
    check: "All locale files parse as valid JSON",
    failure: "Locale silently falls back to default_locale",
  },
  { check: 'Every entry has a "message" field', failure: "getMessage() returns empty string" },
  {
    check: "All keys in source exist in every translated file",
    failure: "Missing keys fall back to source language",
  },
  {
    check: "No extra keys in translated files not in source",
    failure: "Dead strings — unreachable, maintenance burden",
  },
  {
    check: "Every $TOKEN$ in message has a matching placeholder definition",
    failure: "Token rendered literally in the UI",
  },
  {
    check: "Every placeholder definition has a content field",
    failure: "Substitution always resolves to empty string",
  },
  {
    check: "Placeholder tokens unchanged in translated files",
    failure: "Token rendered literally; substitution lost",
  },
  {
    check: "No duplicate keys in any locale file",
    failure: "First definition silently overwritten",
  },
  {
    check: "All __MSG_key__ in manifest exist in default_locale file",
    failure: "Web Store upload rejected",
  },
  {
    check: "default_locale value matches a folder in _locales/",
    failure: 'Extension fails to load: "Catalog file is missing"',
  },
];
