"use client";

import { Link } from "@/i18n/navigation";
import { getRelatedGuides } from "@/lib/guides";
import { useTranslations } from "next-intl";

/**
 * Contextual links from a landing page into the developer guides.
 *
 * Landing pages previously linked to `/guides` zero times outside the header and
 * footer, while the guides linked outward 49 times — so the guide cluster
 * received almost no internal authority from the pages that have it. This block
 * is the return path.
 *
 * The guide titles and descriptions are English, sourced from `lib/guides.ts`,
 * because the guides they point at are themselves English-only. Only the section
 * heading and subheading come from the message catalogue. When the guides are
 * translated (see `plan/seo/guides-translation-plan.md`) this component should
 * read titles from the catalogue instead.
 */
interface RelatedGuidesProps {
  /** Landing page route, e.g. "/firefox". Looked up in `RELATED_GUIDES_BY_PAGE`. */
  path: string;
}

export default function RelatedGuides({ path }: RelatedGuidesProps) {
  const t = useTranslations("relatedGuides");
  const guides = getRelatedGuides(path);

  if (!guides.length) return null;

  return (
    <section className="section-container py-16 md:py-24 border-t border-border/60">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">{t("title")}</h2>
        <p className="text-muted-foreground leading-relaxed mb-8">{t("subtitle")}</p>

        <div className="grid gap-4 sm:grid-cols-2">
          {guides.map(guide => (
            <article
              key={guide.slug}
              className="group relative border border-border rounded-xl p-5 bg-card hover:border-primary/50 transition-colors"
            >
              <h3 className="font-semibold mb-2 leading-snug">
                <Link
                  href={`/guides/${guide.slug}`}
                  className="hover:text-primary transition-colors after:absolute after:inset-0"
                >
                  {guide.title}
                </Link>
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                {guide.description}
              </p>
            </article>
          ))}
        </div>

        <Link
          href="/guides"
          className="inline-block mt-8 text-sm font-medium text-primary hover:underline"
        >
          {t("browseAll")}
        </Link>
      </div>
    </section>
  );
}
