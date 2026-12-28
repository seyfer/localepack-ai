import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/crxjs-i18n" as const;
const TITLE = "Adding i18n to a CRXJS extension";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: TITLE,
    description:
      "CRXJS has no i18n page in its docs. The working pattern: put _locales under public/, declare default_locale in manifest.config.ts, call chrome.i18n directly.",
    alternates,
    openGraph: {
      title: TITLE,
      description:
        "The CRXJS localization pattern nobody wrote down: public/_locales, default_locale in manifest.config.ts, __MSG_ substitution, and verifying the packaged ZIP.",
      ...openGraphHref,
      type: "article",
    },
  };
}

const FAQS = [
  {
    question: "Does CRXJS support i18n?",
    answer:
      "Yes, but it does not wrap it. CRXJS is a Vite plugin for building extensions; its published documentation has no i18n or localization page, so there is no CRXJS-specific helper or import. You use the browser's chrome.i18n API directly and let Vite's publicDir behaviour place the _locales folder in the build output.",
  },
  {
    question: "Where do I put _locales in a CRXJS project?",
    answer:
      "Put it at public/_locales/{lang}/messages.json. Vite copies everything under publicDir to the output root verbatim, so those files land at _locales/{lang}/messages.json inside dist/, which is exactly where Chrome expects them.",
  },
  {
    question: "Why does src/_locales/ not work in CRXJS?",
    answer:
      "Anything under src/ is treated as an input to the module graph rather than as a static asset. Vite only emits files from src/ when something imports them, and emitted assets are renamed and hashed. Nothing produces a literal _locales/ directory at the root of dist/, so Chrome never finds the catalogues.",
  },
  {
    question: "Where does default_locale go in a CRXJS project?",
    answer:
      "In manifest.config.ts, inside the object you pass to defineManifest(). CRXJS builds the real manifest.json from that config, so default_locale is written into dist/manifest.json for you. If _locales/ exists and default_locale is missing, Chrome refuses to load the extension.",
  },
  {
    question: "Why do my messages.json edits not hot-reload in CRXJS dev mode?",
    answer:
      "Files in public/ are static assets, not part of Vite's module graph, so editing them does not trigger the HMR path that source edits do. After changing a messages.json file, reload the extension from chrome://extensions and reopen the popup.",
  },
  {
    question: "How do I confirm _locales made it into the packaged ZIP?",
    answer:
      "Run unzip -l on the archive produced by vite-plugin-zip-pack and grep for _locales. Every locale you shipped should appear as _locales/{lang}/messages.json. If the ZIP is empty of _locales, your files were under src/ instead of public/.",
  },
];

export default async function CrxjsI18n({ params }: { params: Promise<{ locale: string }> }) {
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
            <span className="text-foreground">CRXJS i18n</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-08-08" className="text-sm text-muted-foreground block mb-4">
              August 8, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{TITLE}</h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              CRXJS is a Vite plugin for building browser extensions, and its published
              documentation has no i18n or localization page. That does not mean localization is
              unsupported — it means CRXJS does not wrap it, so you use the browser API directly and
              rely on Vite&rsquo;s static-asset rules to get{" "}
              <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
              into the build. This guide is that pattern, written down.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What CRXJS does and does not give you
              </h2>
              <p className="text-muted-foreground mb-4">
                Being precise here saves an afternoon of searching. CRXJS generates your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>{" "}
                from a typed config file, wires up HMR for content scripts and popups, and manages
                web-accessible resources. It does not ship a translation helper, a message catalogue
                loader, or a typed{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">t()</code>{" "}
                function.
              </p>
              <div className="space-y-3">
                <ScopeCard
                  label="CRXJS handles"
                  items={[
                    "Building manifest.json from manifest.config.ts",
                    "Bundling popup, options, content scripts and the service worker",
                    "HMR during development for source files in the module graph",
                  ]}
                  type="ok"
                />
                <ScopeCard
                  label="You handle"
                  items={[
                    "Creating the _locales folder and messages.json catalogues",
                    "Declaring default_locale in manifest.config.ts",
                    "Calling chrome.i18n.getMessage() at runtime",
                  ]}
                  type="you"
                />
              </div>
              <Callout type="info">
                Contrast this with WXT, which ships an official i18n module, or Plasmo, which
                defines its own accepted locale directories. CRXJS deliberately stays close to plain
                Vite — which is good news, because Vite&rsquo;s static-asset behaviour is well
                specified and gives you a layout that works without any plugin at all.
              </Callout>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The layout: put _locales under public/
              </h2>
              <p className="text-muted-foreground mb-4">
                Vite copies the contents of{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">publicDir</code>{" "}
                to the output root verbatim — no hashing, no renaming, no transformation. That is
                exactly the guarantee a{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                folder needs, because Chrome looks for catalogues at a fixed path relative to the
                extension root.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">Source tree:</p>
              <CodeBlock>{`my-extension/
├── manifest.config.ts
├── vite.config.ts
├── package.json
├── public/
│   └── _locales/              ← copied verbatim to the output root
│       ├── en/
│       │   └── messages.json
│       ├── de/
│       │   └── messages.json
│       └── ja/
│           └── messages.json
└── src/
    ├── popup/
    │   ├── index.html
    │   └── main.tsx
    └── content/
        └── main.tsx`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                Built tree after{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">vite build</code>
                :
              </p>
              <CodeBlock>{`dist/
├── manifest.json              ← generated by CRXJS from manifest.config.ts
├── _locales/                  ← the public/ subtree, unchanged
│   ├── en/
│   │   └── messages.json
│   ├── de/
│   │   └── messages.json
│   └── ja/
│       └── messages.json
├── assets/
│   ├── main-a1b2c3d4.js       ← hashed, because it came from the module graph
│   └── popup-e5f6g7h8.css
└── src/
    └── popup/
        └── index.html`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Note the difference in the two output directories. Files in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">assets/</code>{" "}
                have content hashes appended because Vite processed them. The{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                tree does not, because Vite copied it. Chrome requires the second behaviour: it will
                open{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  _locales/de/messages.json
                </code>{" "}
                by that exact name and nothing else.
              </p>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Why src/_locales/ does not work
              </h2>
              <p className="text-muted-foreground mb-4">
                This is the mistake that costs the most time, because it fails silently: the build
                succeeds, the extension loads, and every string is empty.
              </p>
              <p className="text-muted-foreground mb-4">
                Anything under{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">src/</code> is
                treated as a potential input to the module graph, not as a static asset. Two
                consequences follow:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <strong className="text-foreground">Unimported files are not emitted.</strong> A{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    messages.json
                  </code>{" "}
                  that no module imports is dead weight to the bundler. Nothing references it, so
                  nothing copies it, and it never appears in{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">dist/</code>.
                </ListItem>
                <ListItem>
                  <strong className="text-foreground">Imported files get renamed.</strong> If you do
                  import it to force emission, it comes out as a hashed asset such as{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                    assets/messages-9f8e7d6c.json
                  </code>
                  . Chrome does not look there and has no way to be told to.
                </ListItem>
              </ul>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                What the failure looks like at runtime:
              </p>
              <ErrorBlock>
                {`> chrome.i18n.getMessage("appName")
< ""`}
              </ErrorBlock>
              <p className="text-muted-foreground mt-4">
                An empty string, not an exception. Per the Chrome documentation,{" "}
                <em>
                  &ldquo;If the message is missing, this method returns an empty string
                  (&lsquo;&rsquo;).&rdquo;
                </em>{" "}
                Your popup renders with blank labels and no console error to explain it. If you hit
                this, our guide on{" "}
                <Link
                  href="/guides/chrome-i18n-getmessage-returns-empty"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  getMessage() returning an empty string
                </Link>{" "}
                walks the full diagnostic tree.
              </p>
              <Callout type="warning">
                A quick way to confirm the diagnosis without reading any code: open{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">dist/</code>{" "}
                after a build and check whether a directory literally named{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales</code>{" "}
                sits next to{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  manifest.json
                </code>
                . If it does not, no amount of runtime code will fix it.
              </Callout>
            </section>

            {/* Section 4 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                default_locale in manifest.config.ts
              </h2>
              <p className="text-muted-foreground mb-4">
                CRXJS defines the manifest in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.config.ts
                </code>{" "}
                using{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  defineManifest
                </code>
                , and that object is passed to the plugin in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  vite.config.ts
                </code>
                . There is no separate{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.json
                </code>{" "}
                to edit —{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                goes in the config, and CRXJS writes it into the generated manifest.
              </p>
              <CodeBlock>{`// manifest.config.ts
import { defineManifest } from '@crxjs/vite-plugin'
import pkg from './package.json'

export default defineManifest({
  manifest_version: 3,
  name: '__MSG_appName__',
  description: '__MSG_appDescription__',
  version: pkg.version,
  default_locale: 'en',          // required once _locales/ exists
  action: {
    default_popup: 'src/popup/index.html',
    default_title: '__MSG_actionTitle__',
  },
})`}</CodeBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                And the Vite config that consumes it:
              </p>
              <CodeBlock>{`// vite.config.ts
import { crx } from '@crxjs/vite-plugin'
import { defineConfig } from 'vite'
import manifest from './manifest.config.js'

export default defineConfig({
  plugins: [
    crx({ manifest }),
  ],
})`}</CodeBlock>
              <Callout type="warning">
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale
                </code>{" "}
                and{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">_locales/</code>{" "}
                are a matched pair. Add the folder without the field and Chrome refuses to load the
                extension with{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  default_locale is required if _locales/ is present
                </code>
                . The full list of failure modes is in{" "}
                <Link
                  href="/guides/default-locale-rules-and-errors"
                  className="underline underline-offset-4"
                >
                  default_locale: rules and common errors
                </Link>
                .
              </Callout>
            </section>

            {/* Section 5 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                __MSG_ substitution in the generated manifest
              </h2>
              <p className="text-muted-foreground mb-4">
                Chrome substitutes{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_key__
                </code>{" "}
                tokens in a handful of manifest fields — most usefully{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">name</code> and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  description
                </code>
                , which is what users see in the extensions page and the Web Store listing. Because
                CRXJS generates the manifest from your TypeScript config, you write the tokens as
                plain strings in{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  manifest.config.ts
                </code>{" "}
                and they pass through unchanged.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">
                Every referenced key must exist in the default locale catalogue:
              </p>
              <CodeBlock>{`// public/_locales/en/messages.json
{
  "appName": {
    "message": "Tab Sorter",
    "description": "Extension name shown in the Chrome Web Store"
  },
  "appDescription": {
    "message": "Sort and group your open tabs in one click.",
    "description": "Store listing description, 132 characters max"
  },
  "actionTitle": {
    "message": "Sort tabs",
    "description": "Tooltip on the toolbar icon"
  }
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The token in the manifest is{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  __MSG_appName__
                </code>{" "}
                and the key in the catalogue is{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">appName</code> —
                the underscores are the delimiter, not part of the key. Key lookup is
                case-insensitive, but keeping the casing identical avoids a whole class of confusing
                bugs. See{" "}
                <Link
                  href="/guides/msg-key-manifest-json"
                  className="text-foreground underline underline-offset-4 hover:text-primary"
                >
                  using __MSG_key__ in manifest.json
                </Link>{" "}
                for which fields accept substitution.
              </p>
            </section>

            {/* Section 6 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Runtime: call chrome.i18n directly
              </h2>
              <p className="text-muted-foreground mb-4">
                There is no CRXJS import for this. You call the browser API from your popup, options
                page, content script or service worker exactly as you would in a plain, bundler-free
                extension.
              </p>
              <CodeBlock>{`// src/popup/main.tsx
const t = (key: string, subs?: string[]) => chrome.i18n.getMessage(key, subs)

export function Popup() {
  return (
    <div>
      <h1>{t('appName')}</h1>
      <p>{t('greeting', ['Ada'])}</p>
      <button>{t('actionTitle')}</button>
    </div>
  )
}`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Two properties of{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  getMessage()
                </code>{" "}
                shape how you use it:
              </p>
              <ul className="space-y-2 text-muted-foreground mt-3">
                <ListItem>
                  <strong className="text-foreground">It is synchronous.</strong> It returns a{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">string</code>,
                  not a promise. No loading state, no suspense boundary, no{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">await</code> — it
                  works inline in a render function, which is why the one-line{" "}
                  <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">t()</code> helper
                  above is enough for most extensions.
                </ListItem>
                <ListItem>
                  <strong className="text-foreground">It never throws for a missing key.</strong>{" "}
                  Per the Chrome documentation,{" "}
                  <em>
                    &ldquo;If the message is missing, this method returns an empty string
                    (&lsquo;&rsquo;).&rdquo;
                  </em>{" "}
                  A typo in a key produces a blank label, not an error. Budget for a validation step
                  in CI rather than relying on runtime failures to catch drift.
                </ListItem>
              </ul>
              <Callout type="info">
                Because the failure mode is silence, a{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">t()</code>{" "}
                wrapper that warns when the result is empty pays for itself:
                <CodeBlock>{`const t = (key: string, subs?: string[]) => {
  const value = chrome.i18n.getMessage(key, subs)
  if (import.meta.env.DEV && !value) console.warn('missing i18n key:', key)
  return value
}`}</CodeBlock>
              </Callout>
            </section>

            {/* Section 7 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                The dev-server caveat: catalogues do not hot-reload
              </h2>
              <p className="text-muted-foreground mb-4">
                CRXJS advertises true HMR, including for content scripts, and it delivers — for
                files in the module graph. Your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  messages.json
                </code>{" "}
                files are not in the module graph. They are static assets under{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">public/</code>,
                copied rather than compiled, so the mechanism that pushes source edits into a
                running extension does not apply to them.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">You edit</th>
                      <th className="text-left px-4 py-3 font-semibold">What you must do</th>
                    </tr>
                  </thead>
                  <tbody>
                    {HMR_TABLE.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground align-top">
                          {row.edit}
                        </td>
                        <td className="px-4 py-3 text-xs align-top">{row.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4">
                In practice the workflow is: change the string, then reload the extension from{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  chrome://extensions
                </code>{" "}
                and reopen the surface you are testing. It is worth knowing this up front, because
                the natural assumption after seeing content-script HMR work is that a stale string
                means your code is wrong — when it only means the asset was not re-served.
              </p>
            </section>

            {/* Section 8 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Packaging: vite-plugin-zip-pack
              </h2>
              <p className="text-muted-foreground mb-4">
                CRXJS projects package for the Web Store with{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">
                  vite-plugin-zip-pack
                </code>
                , which zips the build output after{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">vite build</code>{" "}
                finishes. Because it archives whatever is in the input directory, and{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">_locales</code>{" "}
                is already there by then, no extra configuration is needed for localization.
              </p>
              <CodeBlock>{`// vite.config.ts
import { crx } from '@crxjs/vite-plugin'
import { defineConfig } from 'vite'
import zip from 'vite-plugin-zip-pack'
import manifest from './manifest.config.js'
import { name, version } from './package.json'

export default defineConfig({
  plugins: [
    crx({ manifest }),
    zip({ outDir: 'release', outFileName: \`crx-\${name}-\${version}.zip\` }),
  ],
})`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The plugin defaults to reading from{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">dist</code> and
                writing to{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">dist-zip</code>;
                the example above overrides the output directory and file name only. If your build
                writes elsewhere, set{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">inDir</code> to
                match.
              </p>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                Verify the catalogues actually shipped:
              </p>
              <CodeBlock>{`$ unzip -l release/crx-tab-sorter-1.0.0.zip | grep _locales

      412  08-08-2026 10:22   _locales/en/messages.json
      438  08-08-2026 10:22   _locales/de/messages.json
      451  08-08-2026 10:22   _locales/ja/messages.json`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                No output from that command means no catalogues in the archive. Uploading it would
                give you an extension that shows blank strings for every user, including the ones
                who would have matched your default locale. Make this{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">grep</code> a
                step in your release script — it costs nothing and catches the one mistake that is
                invisible until users report it.
              </p>
            </section>

            {/* Section 9 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Verification checklist</h2>
              <p className="text-muted-foreground mb-4">
                Run this once after wiring i18n up. Every step is observable — none of it depends on
                reading code.
              </p>
              <div className="space-y-3">
                {CHECKLIST.map((item, i) => (
                  <CheckStep key={i} n={i + 1} title={item.title} detail={item.detail} />
                ))}
              </div>
              <Callout type="info">
                Switching Chrome&rsquo;s UI language is the only honest end-to-end test. Everything
                short of it — inspecting{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">dist/</code>,
                calling{" "}
                <code className="text-sm bg-muted/60 px-1 py-0.5 rounded font-mono">
                  getMessage()
                </code>{" "}
                in the console — confirms that the default locale works, which is also what a
                completely broken fallback chain looks like from the outside.
              </Callout>
            </section>

            {/* Section 10 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Where to go once the pattern works
              </h2>
              <p className="text-muted-foreground mb-4">
                The CRXJS-specific part ends here. Everything past this point is ordinary Chrome
                extension localization, and it is the same regardless of which bundler produced your{" "}
                <code className="text-sm bg-muted px-1.5 py-0.5 rounded font-mono">dist/</code>:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  <Link
                    href="/guides/chrome-i18n"
                    className="text-foreground underline underline-offset-4 hover:text-primary"
                  >
                    chrome.i18n: the complete API reference
                  </Link>{" "}
                  — every method, its return type, and which ones are asynchronous.
                </ListItem>
                <ListItem>
                  <Link
                    href="/guides/messages-json-format-explained"
                    className="text-foreground underline underline-offset-4 hover:text-primary"
                  >
                    The messages.json format explained
                  </Link>{" "}
                  — every field, plus how placeholders survive translation.
                </ListItem>
                <ListItem>
                  <Link
                    href="/guides/chrome-extension-locale-codes"
                    className="text-foreground underline underline-offset-4 hover:text-primary"
                  >
                    Chrome extension locale codes
                  </Link>{" "}
                  — the exact folder names Chrome accepts, and what happens to the ones it does not.
                </ListItem>
                <ListItem>
                  <Link
                    href="/guides/validate-messages-json"
                    className="text-foreground underline underline-offset-4 hover:text-primary"
                  >
                    Validating messages.json
                  </Link>{" "}
                  — catching key drift in CI instead of in a user report.
                </ListItem>
              </ul>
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
              <h2 className="text-xl font-bold tracking-tight mb-2">
                Fill public/_locales without a TMS
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Once the CRXJS side works, you still need catalogues in every language you ship.
                LocalePack takes your source{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  messages.json
                </code>
                , translates it into 52 locales, and returns a{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">_locales</code> ZIP
                you unzip straight into{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">public/</code>.
                Every folder name is a valid Chrome locale code, and placeholders like{" "}
                <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">
                  $PLACEHOLDER$
                </code>{" "}
                and <code className="text-sm bg-muted px-1 py-0.5 rounded font-mono">$1</code> are
                preserved. Pay once — no account, no subscription.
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

function ListItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="text-muted-foreground mt-1 shrink-0">•</span>
      <span>{children}</span>
    </li>
  );
}

function ScopeCard({ label, items, type }: { label: string; items: string[]; type: "ok" | "you" }) {
  return (
    <div
      className={`border rounded-lg p-4 ${type === "ok" ? "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20" : "border-border bg-card"}`}
    >
      <p className="font-semibold text-sm mb-2">{label}</p>
      <ul className="space-y-1.5 text-sm text-muted-foreground">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <span className="mt-1 shrink-0 text-xs">{type === "ok" ? "✓" : "→"}</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CheckStep({ n, title, detail }: { n: number; title: string; detail: string }) {
  return (
    <div className="border border-border rounded-lg p-4 flex gap-3">
      <span className="shrink-0 w-6 h-6 rounded-full bg-muted text-xs font-semibold flex items-center justify-center">
        {n}
      </span>
      <div>
        <p className="font-semibold text-sm mb-1">{title}</p>
        <p className="text-sm text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

const HMR_TABLE = [
  { edit: "src/popup/main.tsx", action: "Nothing — HMR pushes the change automatically" },
  { edit: "src/content/main.tsx", action: "Nothing — CRXJS handles content-script HMR" },
  {
    edit: "public/_locales/en/messages.json",
    action: "Reload the extension, then reopen the popup",
  },
  {
    edit: "manifest.config.ts",
    action: "Restart the dev server — the manifest is generated at startup",
  },
];

const CHECKLIST = [
  {
    title: "Build and inspect the output root",
    detail:
      "Run vite build and confirm dist/_locales/ sits next to dist/manifest.json. If it is missing, your catalogues are under src/ rather than public/.",
  },
  {
    title: "Confirm default_locale reached the generated manifest",
    detail:
      "Open dist/manifest.json and check that default_locale is present and matches a folder name inside dist/_locales/ exactly, including case.",
  },
  {
    title: "Load unpacked",
    detail:
      "Go to chrome://extensions, enable Developer mode, and load the dist/ folder. A missing or mismatched default_locale fails here, loudly, before anything else runs.",
  },
  {
    title: "Check the name and description",
    detail:
      "The extension card should show your translated name, not the literal string __MSG_appName__. A literal token means the key is absent from the default locale catalogue.",
  },
  {
    title: "Call getMessage() from the popup console",
    detail:
      "Right-click the popup, choose Inspect, and run chrome.i18n.getMessage('appName'). An empty string means the key is missing; a correct string means the catalogue loaded.",
  },
  {
    title: "Switch Chrome's UI language and reload",
    detail:
      "In Chrome settings, change the display language to one you translated, restart the browser, and reopen the popup. The strings should change. This is the only step that proves the non-default locales work.",
  },
];
