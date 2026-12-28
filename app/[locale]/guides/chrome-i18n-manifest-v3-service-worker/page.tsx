import { Link } from "@/i18n/navigation";
import { generateBlogArticleBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { buildGuideArticleJsonLd } from "@/lib/seo/guide-article-json-ld";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { setRequestLocale } from "next-intl/server";

const ARTICLE_PATH = "/guides/chrome-i18n-manifest-v3-service-worker" as const;

const TITLE = "chrome.i18n in MV3 service workers";
const HEADLINE = "chrome.i18n in Manifest V3 service workers";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, ARTICLE_PATH);
  return {
    title: TITLE,
    description:
      "Synchronous getMessage() is an advantage in an MV3 service worker, not a problem. What actually breaks: the DOM, cached globals, and localStorage.",
    alternates,
    openGraph: {
      title: TITLE,
      description:
        "Why synchronous getMessage() is fine in an MV3 service worker, and what genuinely breaks: the DOM, cached globals, localStorage and XMLHttpRequest.",
      ...openGraphHref,
      type: "article",
    },
  };
}

export default async function ChromeI18nManifestV3ServiceWorker({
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
            <span className="text-foreground">chrome.i18n in MV3 service workers</span>
          </nav>

          {/* Article header */}
          <header className="mb-10">
            <time dateTime="2026-08-08" className="text-sm text-muted-foreground block mb-4">
              August 8, 2026
            </time>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              chrome.i18n in Manifest V3 service workers
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              A claim you will meet repeatedly is that <Code>chrome.i18n.getMessage()</Code> is
              unsuitable for Manifest V3 because it is synchronous. That is backwards. Synchronous
              is exactly what you want in a service worker. The things that genuinely break when a
              background page becomes a service worker are the DOM, cached globals,{" "}
              <Code>localStorage</Code> and <Code>XMLHttpRequest</Code> — and every common i18n bug
              in MV3 traces back to one of those four.
            </p>
          </header>

          <div className="space-y-8 text-[15px] leading-7">
            {/* Section 1 */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Synchronous is a feature here, not a bug
              </h2>
              <p className="text-muted-foreground mb-4">
                <Code>chrome.i18n.getMessage()</Code> is synchronous and returns a{" "}
                <Code>string</Code>. So is <Code>chrome.i18n.getUILanguage()</Code>. Neither takes a
                callback, neither returns a promise, and neither needs one: the message catalogues
                are read when the extension loads, so by the time any of your code runs the strings
                are already in memory.
              </p>
              <p className="text-muted-foreground mb-4">
                In a service worker that property is worth a great deal. The Chrome migration guide
                describes the execution model plainly:
              </p>
              <Callout type="info">
                &ldquo;Service workers are ephemeral, which means they&rsquo;ll likely start, run,
                and terminate repeatedly during a user&rsquo;s browser session. It also means that
                data is not immediately available in global variables since the previous context was
                torn down.&rdquo;
              </Callout>
              <p className="text-muted-foreground mt-4">
                Every asynchronous step in a service worker is an opportunity for the worker to be
                torn down mid-flight, and every piece of state you hold across an await is state you
                may lose. A synchronous call has neither problem. There is no promise to await, no
                initialization phase to sequence, and nothing to restore after a restart:
              </p>
              <CodeBlock>{`// background.js — a Manifest V3 service worker

chrome.action.onClicked.addListener(function (tab) {
  // No await. No initialization. Correct on the very first line of a
  // freshly restarted worker, and identical on the thousandth.
  const title = chrome.i18n.getMessage("notificationTitle");
  const body = chrome.i18n.getMessage("notificationBody", [tab.title]);

  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/128.png",
    title: title,
    message: body,
  });
});`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Compare that with a runtime catalogue fetch, which has to be awaited, has to be
                cached somewhere durable, and has to handle the case where the worker died between
                the fetch and its use. The synchronous API sidesteps the entire class of problem.
              </p>
            </section>

            {/* Section 2 — the DOM */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What actually breaks #1: there is no DOM
              </h2>
              <p className="text-muted-foreground mb-4">
                This is the real gotcha, and it accounts for most &ldquo;chrome.i18n does not work
                in MV3&rdquo; reports. The migration guide is unambiguous about service workers:
              </p>
              <Callout type="warning">
                &ldquo;They can&rsquo;t access the DOM or the <Code>window</Code> interface&rdquo;
              </Callout>
              <p className="text-muted-foreground mt-4 mb-4">
                Nearly every Chrome extension i18n tutorial includes the same small helper: mark up
                your HTML with <Code>data-i18n</Code> attributes, then walk the document and
                substitute the translations. Under Manifest V2 that helper could live in the
                background page, because a background page <em>was</em> a document. In Manifest V3
                it cannot.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">
                Does not work in a service worker:
              </p>
              <BadCodeBlock>{`// background.js — MV3 service worker
// ReferenceError: document is not defined

function localizeHtml() {
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    el.textContent = chrome.i18n.getMessage(el.dataset.i18n);
  });
}

localizeHtml();`}</BadCodeBlock>
              <p className="text-muted-foreground mt-4">
                <Code>document</Code> is not defined in the service worker&rsquo;s global scope, so
                the reference throws. Note what is <em>not</em> the problem:{" "}
                <Code>getMessage()</Code> would have returned the right string. The failure is in
                the traversal, not the translation.
              </p>
              <p className="text-muted-foreground mt-6 mb-3 font-medium text-sm">
                Works — the same helper, in the document that owns the markup:
              </p>
              <CodeBlock>{`// popup.js (or options.js, or a content script)
// Loaded by popup.html with <script src="popup.js" defer></script>

function localizeHtml(root) {
  root.querySelectorAll("[data-i18n]").forEach(function (el) {
    const value = chrome.i18n.getMessage(el.dataset.i18n);
    if (value === "" || value === undefined) {
      console.warn("[i18n] unresolved key:", el.dataset.i18n);
      return; // leave the source text in place
    }
    el.textContent = value;
  });

  root.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
    // data-i18n-attr="title:tooltipSave,aria-label:ariaSave"
    el.dataset.i18nAttr.split(",").forEach(function (pair) {
      const parts = pair.split(":");
      const value = chrome.i18n.getMessage(parts[1]);
      if (value) el.setAttribute(parts[0], value);
    });
  });
}

localizeHtml(document);`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The division of responsibility is the whole lesson: the service worker localizes{" "}
                <em>values it passes to Chrome APIs</em>; documents localize{" "}
                <em>their own markup</em>. Nothing needs to cross the boundary, and in particular
                you should not be sending translated strings from the worker to the popup over{" "}
                <Code>chrome.runtime.sendMessage</Code> — the popup can call{" "}
                <Code>getMessage()</Code> itself, synchronously, with no round trip.
              </p>
              <Callout type="info">
                If a key resolves to an empty string the helper above logs it and leaves your source
                markup alone, which is far easier to spot than a blank element.{" "}
                <GuideLink href="/guides/chrome-i18n-getmessage-returns-empty">
                  Why getMessage() returns an empty string
                </GuideLink>{" "}
                covers every cause of that.
              </Callout>
            </section>

            {/* Section 3 — ephemerality */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What actually breaks #2: global variables do not survive
              </h2>
              <p className="text-muted-foreground mb-4">
                A pattern carried over from Manifest V2 background pages is to resolve every string
                once at startup and keep it in a module-level object. In a service worker that is
                pointless at best and actively misleading at worst, for the reason quoted above:
                data is not available in global variables after the previous context was torn down.
              </p>
              <p className="text-muted-foreground mb-3 font-medium text-sm">Anti-pattern:</p>
              <BadCodeBlock>{`// background.js — MV3 service worker

// Runs on every cold start of the worker, which may be dozens of times
// per browsing session. The object is discarded each time the worker
// is terminated, so this "cache" never actually caches anything.
const STRINGS = {
  title: chrome.i18n.getMessage("notificationTitle"),
  body: chrome.i18n.getMessage("notificationBody"),
  menu: chrome.i18n.getMessage("contextMenuLabel"),
};

chrome.alarms.onAlarm.addListener(function () {
  // Worked in testing because the worker was still warm.
  // In production STRINGS may have been rebuilt seconds ago — or the
  // listener may be running in a context where top-level work was
  // reordered relative to what you expect.
  showNotification(STRINGS.title, STRINGS.body);
});`}</BadCodeBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">Fix:</p>
              <CodeBlock>{`// background.js — MV3 service worker

chrome.alarms.onAlarm.addListener(function () {
  // Resolve at the point of use. It is synchronous, it reads from a
  // catalogue that is already in memory, and it is correct whether the
  // worker started a millisecond ago or has been alive for an hour.
  showNotification(
    chrome.i18n.getMessage("notificationTitle"),
    chrome.i18n.getMessage("notificationBody")
  );
});`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                There is no performance argument for the cache. <Code>getMessage()</Code> is a
                synchronous lookup against a catalogue Chrome already parsed at extension load;
                calling it in a handler that fires a few times a minute costs nothing measurable.
                The cache adds a lifecycle dependency in exchange for nothing.
              </p>
              <Callout type="warning">
                The general rule for MV3 service workers is: keep top-level code limited to
                registering event listeners, and do the actual work inside the handlers. Applied to
                i18n, that means no string resolution at module scope.
              </Callout>
            </section>

            {/* Section 4 — localStorage */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What actually breaks #3: no window.localStorage
              </h2>
              <p className="text-muted-foreground mb-4">
                Extensions frequently offer a &ldquo;display language&rdquo; setting that overrides
                the browser UI language. Under Manifest V2 that preference commonly lived in{" "}
                <Code>localStorage</Code>. It cannot in Manifest V3:
              </p>
              <Callout type="warning">
                &ldquo;The web platform&rsquo;s <Code>Storage</Code> interface (accessible from{" "}
                <Code>window.localStorage</Code>) cannot be used in a service worker&rdquo;
              </Callout>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">Anti-pattern:</p>
              <BadCodeBlock>{`// background.js — MV3 service worker
const chosen = localStorage.getItem("uiLanguage") || "en";`}</BadCodeBlock>
              <p className="text-muted-foreground mt-4 mb-3 font-medium text-sm">
                Fix — <Code>chrome.storage</Code>, which is available in every extension context:
              </p>
              <CodeBlock>{`// Reading the preference in the service worker
chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (msg.type !== "getLanguage") return false;

  chrome.storage.sync.get({ uiLanguage: null }).then(function (items) {
    sendResponse({
      // Fall back to what Chrome itself is using.
      language: items.uiLanguage || chrome.i18n.getUILanguage(),
    });
  });

  return true; // keep the message channel open for the async response
});

// Writing it from the options page
document.querySelector("#language").addEventListener("change", function (e) {
  chrome.storage.sync.set({ uiLanguage: e.target.value });
});`}</CodeBlock>
              <Callout type="info">
                An important limitation to design around: <Code>chrome.i18n.getMessage()</Code>{" "}
                always resolves against the browser&rsquo;s locale, not a preference you stored.
                There is no argument for &ldquo;give me this key in Spanish&rdquo;. If you need a
                genuine in-extension language switcher, you have to ship a second set of catalogues
                that you load and index yourself, and use <Code>chrome.i18n</Code> only for the
                browser-locale path. Most extensions are better served by localizing to the browser
                locale and skipping the switcher entirely.
              </Callout>
            </section>

            {/* Section 5 — XHR */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                What actually breaks #4: no XMLHttpRequest
              </h2>
              <p className="text-muted-foreground mb-4">
                This one only bites if you were fetching translation catalogues at runtime instead
                of shipping <Code>_locales</Code>. The constraint:
              </p>
              <Callout type="warning">
                &ldquo;<Code>XMLHttpRequest()</Code> can&rsquo;t be called from a service
                worker&rdquo;
              </Callout>
              <p className="text-muted-foreground mt-4">
                Libraries that predate Manifest V3 sometimes load JSON catalogues over{" "}
                <Code>XMLHttpRequest</Code> internally, so the failure can appear inside a
                dependency rather than in your own code. <Code>fetch()</Code> is available in a
                service worker and is the direct replacement:
              </p>
              <CodeBlock>{`// Reading a packaged JSON file from the service worker
fetch(chrome.runtime.getURL("_locales/en/messages.json"))
  .then(function (r) { return r.json(); })
  .then(function (catalogue) {
    console.log("keys:", Object.keys(catalogue).length);
  });`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                That said, the better answer is usually not to fetch at all. Shipping{" "}
                <Code>_locales/</Code> and letting Chrome resolve strings for you removes the
                network dependency, removes the async initialization, removes the caching question,
                and gives you localized manifest fields and Web Store metadata as a side effect. It
                is also what makes the synchronous <Code>getMessage()</Code> possible in the first
                place. See{" "}
                <GuideLink href="/guides/messages-json-format-explained">
                  the messages.json format explained
                </GuideLink>{" "}
                for the catalogue structure.
              </p>
            </section>

            {/* Section 6 — context table */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Which chrome.i18n calls are safe where
              </h2>
              <p className="text-muted-foreground mb-4">
                All four methods are callable from all four contexts. What differs is how you have
                to write the call.
              </p>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-left px-4 py-3 font-semibold">Method</th>
                      <th className="text-left px-4 py-3 font-semibold">Shape</th>
                      <th className="text-left px-4 py-3 font-semibold">Service worker</th>
                      <th className="text-left px-4 py-3 font-semibold">
                        Popup / options / content script
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {METHOD_ROWS.map((row, i) => (
                      <tr
                        key={i}
                        className={`border-b border-border last:border-0 ${i % 2 === 0 ? "" : "bg-muted/20"}`}
                      >
                        <td className="px-4 py-3 font-mono text-xs align-top">{row.method}</td>
                        <td className="px-4 py-3 text-xs align-top text-muted-foreground">
                          {row.shape}
                        </td>
                        <td className="px-4 py-3 text-xs align-top text-muted-foreground">
                          {row.worker}
                        </td>
                        <td className="px-4 py-3 text-xs align-top text-muted-foreground">
                          {row.document}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-muted-foreground mt-4">
                The two synchronous methods need no special handling anywhere. The two asynchronous
                ones return promises and need ordinary promise handling in every context — there is
                nothing service-worker-specific about them <em>except</em> the lifecycle: start them
                from inside the event handler that needs the result rather than at module scope, so
                the work is tied to an event the worker is alive to serve.
              </p>
              <CodeBlock>{`// Correct: async i18n work inside the handler that needs it
chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (msg.type !== "detect") return false;

  chrome.i18n.detectLanguage(msg.text).then(function (result) {
    sendResponse(result);
  });

  return true; // keep the channel open until sendResponse fires
});`}</CodeBlock>
              <Callout type="warning">
                Returning <Code>true</Code> from an <Code>onMessage</Code> listener is what keeps
                the message channel open for an asynchronous <Code>sendResponse</Code>. Forget it
                and your caller receives <Code>undefined</Code> — a failure that looks like an i18n
                bug and is not one.
              </Callout>
            </section>

            {/* Section 7 — worker-side surfaces */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Localizing what genuinely lives in the worker
              </h2>
              <p className="text-muted-foreground mb-4">
                Once the DOM traversal moves out, a real list remains of user-visible strings the
                service worker owns. These are the calls that belong there.
              </p>

              <p className="text-muted-foreground mt-6 mb-3 font-medium text-sm">Notifications</p>
              <CodeBlock>{`chrome.notifications.create("sync-done", {
  type: "basic",
  iconUrl: "icons/128.png",
  title: chrome.i18n.getMessage("syncDoneTitle"),
  message: chrome.i18n.getMessage("syncDoneBody", [String(count)]),
  buttons: [{ title: chrome.i18n.getMessage("viewDetails") }],
});`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Notice <Code>String(count)</Code>. Substitutions must be strings; a number silently
                does the wrong thing in some code paths and is trivial to guard against.
              </p>

              <p className="text-muted-foreground mt-6 mb-3 font-medium text-sm">Context menus</p>
              <CodeBlock>{`function buildMenus() {
  chrome.contextMenus.removeAll(function () {
    chrome.contextMenus.create({
      id: "translate-selection",
      title: chrome.i18n.getMessage("menuTranslateSelection"),
      contexts: ["selection"],
    });
  });
}

// Menu items persist for the extension, so their labels are captured at
// creation time. Rebuild on startup as well as on install so a changed
// browser language is picked up.
chrome.runtime.onInstalled.addListener(buildMenus);
chrome.runtime.onStartup.addListener(buildMenus);`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                The <Code>removeAll()</Code> call matters: creating a menu item with an id that
                already exists is an error, and <Code>onInstalled</Code> plus <Code>onStartup</Code>{" "}
                will both fire over the life of an installation.
              </p>

              <p className="text-muted-foreground mt-6 mb-3 font-medium text-sm">
                Alarm-driven messages
              </p>
              <CodeBlock>{`chrome.alarms.onAlarm.addListener(function (alarm) {
  if (alarm.name !== "daily-reminder") return;

  // Resolved here, not at module scope — see the caching section above.
  chrome.notifications.create({
    type: "basic",
    iconUrl: "icons/128.png",
    title: chrome.i18n.getMessage("reminderTitle"),
    message: chrome.i18n.getMessage("reminderBody"),
  });
});`}</CodeBlock>

              <p className="text-muted-foreground mt-6 mb-3 font-medium text-sm">
                Toolbar button state
              </p>
              <CodeBlock>{`// Static toolbar strings belong in the manifest, where Chrome performs
// __MSG_key__ substitution for you. Use the API for anything that
// changes at runtime:
chrome.action.setTitle({
  tabId: tab.id,
  title: chrome.i18n.getMessage("actionTitleEnabled"),
});

chrome.action.setBadgeText({ tabId: tab.id, text: String(count) });`}</CodeBlock>
              <p className="text-muted-foreground mt-4">
                Badge text is one of the few strings you should generally <em>not</em> put through
                the catalogue — it is two or three characters and usually a number. Titles,
                tooltips, notification bodies and menu labels all should go through it. The manifest
                side of this is covered in{" "}
                <GuideLink href="/guides/msg-key-manifest-json">
                  __MSG_key__ in manifest.json
                </GuideLink>
                .
              </p>
            </section>

            {/* Section 8 — checklist */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">
                Migration checklist for an MV2 background page
              </h2>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  Search the background script for <Code>document</Code>, <Code>window</Code>, and{" "}
                  <Code>DOMParser</Code>. Every hit is code that must move to a popup, options page
                  or content script.
                </ListItem>
                <ListItem>
                  Search for a <Code>data-i18n</Code> traversal. It belongs in the document that
                  owns the markup, loaded from that page&rsquo;s own script.
                </ListItem>
                <ListItem>
                  Delete any module-level object that caches resolved strings. Call{" "}
                  <Code>getMessage()</Code> at the point of use instead.
                </ListItem>
                <ListItem>
                  Replace <Code>localStorage</Code> with <Code>chrome.storage</Code>, including any
                  stored language preference.
                </ListItem>
                <ListItem>
                  Replace <Code>XMLHttpRequest</Code> with <Code>fetch()</Code>, or better, delete
                  the runtime catalogue fetch and ship <Code>_locales/</Code>.
                </ListItem>
                <ListItem>
                  Move top-level work into event listeners. Register the listeners at module scope;
                  do the work inside them.
                </ListItem>
                <ListItem>
                  Rebuild context menus on <Code>onStartup</Code> as well as{" "}
                  <Code>onInstalled</Code>, so labels track the browser language.
                </ListItem>
                <ListItem>
                  Validate the catalogue itself before blaming the runtime — see{" "}
                  <GuideLink href="/guides/validate-messages-json">
                    validating messages.json
                  </GuideLink>
                  .
                </ListItem>
              </ul>
            </section>

            {/* Section 9 — how to test */}
            <section>
              <h2 className="text-2xl font-bold tracking-tight mb-4">Testing this properly</h2>
              <p className="text-muted-foreground mb-4">
                The lifecycle bugs above hide during development because a worker you are actively
                debugging stays warm. Two habits expose them:
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <ListItem>
                  Open the service worker inspector from the extension&rsquo;s card on{" "}
                  <Code>chrome://extensions</Code> and watch it stop and restart. Trigger your
                  feature immediately <em>after</em> a restart, not while you have been stepping
                  through it.
                </ListItem>
                <ListItem>
                  Run the <Code>debugMessage()</Code> helper from{" "}
                  <GuideLink href="/guides/chrome-i18n-getmessage-returns-empty">
                    the empty-string guide
                  </GuideLink>{" "}
                  inside the worker inspector. It distinguishes an empty string from{" "}
                  <Code>undefined</Code>, which tells you whether you have a catalogue problem or a
                  call-site problem.
                </ListItem>
                <ListItem>
                  Change Chrome&rsquo;s UI language and restart the browser, then re-test the
                  worker-side surfaces specifically. Notification titles and context menu labels are
                  the ones that go stale.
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
                Ship _locales instead of fetching catalogues
              </h2>
              <p className="text-muted-foreground text-sm mb-4">
                Everything on this page gets simpler when the strings are already in the extension.
                LocalePack takes your source <Code>messages.json</Code> and returns a{" "}
                <Code>_locales</Code> ZIP — upload, pay once, download. No account and no
                subscription. Placeholders such as <Code>$PLACEHOLDER$</Code> and <Code>$1</Code>{" "}
                are preserved, and all 52 locales are valid Chrome <Code>_locales</Code> folder
                names.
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

function BadCodeBlock({ children }: { children: string }) {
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

// --- Data ---

const METHOD_ROWS = [
  {
    method: "getMessage()",
    shape: "Synchronous, returns string",
    worker: "Call it directly, at the point of use. No await, no init, no cache.",
    document: "Call it directly. Also the right place for data-i18n DOM traversal.",
  },
  {
    method: "getUILanguage()",
    shape: "Synchronous, returns string",
    worker: "Call it directly. Useful for logging which catalogue is in play.",
    document: "Call it directly.",
  },
  {
    method: "getAcceptLanguages()",
    shape: "Asynchronous, returns Promise",
    worker: "Await it inside an event handler, not at module scope.",
    document: "Ordinary promise handling.",
  },
  {
    method: "detectLanguage()",
    shape: "Asynchronous, returns Promise",
    worker: "Await it inside an event handler; return true from onMessage listeners.",
    document: "Ordinary promise handling.",
  },
];

const FAQS = [
  {
    question: "Is chrome.i18n.getMessage() usable in a Manifest V3 service worker?",
    answer:
      "Yes, and its synchronous signature is an advantage there rather than a limitation. Because it returns a string immediately, there is no promise to await and no state to lose when the worker is torn down and restarted. The common claim that a synchronous API is unsuitable for MV3 gets this backwards.",
  },
  {
    question: "Why does document.querySelectorAll('[data-i18n]') fail in my MV3 background script?",
    answer:
      'Because service workers "can\'t access the DOM or the window interface", so document is not defined and the reference throws. The DOM traversal helper belongs in the popup, the options page or a content script — the document that owns the markup — where it can call chrome.i18n.getMessage() itself with no round trip to the worker.',
  },
  {
    question: "Should I cache resolved i18n strings in a global variable in the service worker?",
    answer:
      'No. Chrome\'s own guidance is that "data is not immediately available in global variables since the previous context was torn down", so a module-level cache is rebuilt on every cold start and buys nothing. getMessage() is a synchronous lookup against a catalogue Chrome already parsed at load time; call it at the point of use.',
  },
  {
    question: "How do I store a user's chosen language in Manifest V3?",
    answer:
      'Use chrome.storage. Chrome documents the constraint directly: "The web platform\'s Storage interface (accessible from window.localStorage) cannot be used in a service worker". Be aware that chrome.i18n.getMessage() always resolves against the browser locale and takes no locale argument, so a true in-extension language switcher requires catalogues you load and index yourself.',
  },
  {
    question: "Can I fetch translation files at runtime from an MV3 service worker?",
    answer:
      'Not with XMLHttpRequest, which "can\'t be called from a service worker"; fetch() is the replacement and works fine. The better answer is usually to ship _locales/ so Chrome resolves strings for you — that removes the network dependency, the async initialization and the caching question, and it localizes your manifest fields as a side effect.',
  },
  {
    question: "Which chrome.i18n methods are asynchronous?",
    answer:
      "getAcceptLanguages() and detectLanguage() are asynchronous and return promises; getMessage() and getUILanguage() are synchronous and return strings. In a service worker, start the asynchronous calls from inside the event handler that needs the result rather than at module scope, and return true from an onMessage listener if you respond after an await.",
  },
];
