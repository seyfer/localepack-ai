"use client";

import { useBrowser } from "@/contexts/BrowserContext";
import { AlertTriangle } from "lucide-react";

/**
 * Per-platform divergent content.
 *
 * Every other section on a browser landing page renders identical copy across
 * `/`, `/firefox`, `/edge`, `/safari`, `/opera` and `/webextension-localization`.
 * This section is the one that must differ, so its copy comes entirely from
 * `browserConfig.<id>.platformNotes` in the message catalogue. Renders nothing
 * when a platform has no notes rather than falling back to another browser's.
 *
 * The catalogue is untyped JSON that round-trips through an external translation
 * service (see `scripts/extract-untranslated.mjs`), so every field is shape-checked
 * at runtime rather than trusted. A translator that collapses `items` into a string
 * would otherwise pass a truthy `.length` check and then throw inside `.map`,
 * taking down the whole page for that locale.
 */
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

export default function BrowserPlatformNotes() {
  const config = useBrowser();
  const notes = config.platformNotes;

  const items = Array.isArray(notes?.items)
    ? notes.items.filter(item => isNonEmptyString(item?.heading) && isNonEmptyString(item?.body))
    : [];

  if (!items.length || !isNonEmptyString(notes?.title) || !isNonEmptyString(notes?.intro)) {
    return null;
  }

  return (
    <section className="section-container py-16 md:py-24 border-t border-border/60">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">{notes.title}</h2>
        <p className="text-muted-foreground leading-relaxed mb-10">{notes.intro}</p>

        <dl className="space-y-8">
          {items.map(item => (
            <div key={item.heading} className="border-l-2 border-primary/30 pl-5">
              <dt className="font-semibold text-foreground mb-1.5">{item.heading}</dt>
              <dd className="text-muted-foreground text-[15px] leading-7">{item.body}</dd>
            </div>
          ))}
        </dl>

        {isNonEmptyString(notes.gotcha) ? (
          <div className="mt-10 flex gap-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
            <AlertTriangle
              className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-500"
              aria-hidden="true"
            />
            <p className="text-[15px] leading-7 text-muted-foreground">{notes.gotcha}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
