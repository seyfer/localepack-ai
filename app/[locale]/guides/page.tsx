import { Link } from "@/i18n/navigation";
import { GUIDES } from "@/lib/guides";
import { generatePageBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { getTranslations, setRequestLocale } from "next-intl/server";

const PAGE_PATH = "/guides";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, PAGE_PATH);
  return {
    title: "Guides – App Localization & i18n Developer Guides",
    description:
      "Developer guides on i18n formats and frameworks: messages.json, Next.js translations, i18next, Vue i18n, and more — written for developers, not translators.",
    alternates,
    openGraph: {
      title: "Guides – App Localization & i18n Developer Guides",
      description:
        "Developer guides on i18n formats and frameworks: messages.json, Next.js translations, i18next, Vue i18n, and more — written for developers, not translators.",
      ...openGraphHref,
    },
  };
}

export default async function GuidesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const breadcrumbList = generatePageBreadcrumbList(tBreadcrumbs("guides"), "/guides", {
    home: tBreadcrumbs("home"),
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbList) }}
      />
      <div className="section-container py-16 md:py-24">
        {/* Header */}
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-primary mb-3">Developer Guides</p>
          <h1 className="text-4xl font-bold tracking-tight mb-4">Developer Guides</h1>
          <p className="text-lg text-muted-foreground">
            Deep-dive guides on i18n formats and frameworks —{" "}
            <code className="text-sm bg-muted px-1.5 py-0.5 rounded">messages.json</code>, Next.js
            translations, i18next, and more — written for developers, not translators.
          </p>
        </div>

        {/* Article list */}
        <div className="grid gap-6 max-w-3xl">
          {GUIDES.map(article => (
            <article
              key={article.slug}
              className="group relative border border-border rounded-xl p-6 bg-card hover:border-primary/50 transition-colors"
            >
              {!article.published && (
                <span className="inline-flex items-center text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full mb-3">
                  Coming soon
                </span>
              )}
              {article.published && article.date && (
                <time dateTime={article.date} className="text-xs text-muted-foreground block mb-3">
                  {new Date(article.date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </time>
              )}
              <h2 className="text-xl font-semibold mb-2">
                {article.published ? (
                  <Link
                    href={`/guides/${article.slug}`}
                    className="hover:text-primary transition-colors after:absolute after:inset-0"
                  >
                    {article.title}
                  </Link>
                ) : (
                  article.title
                )}
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                {article.description}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {article.keywords.map(kw => (
                  <span
                    key={kw}
                    className="text-xs font-mono bg-muted text-muted-foreground px-2 py-0.5 rounded"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
