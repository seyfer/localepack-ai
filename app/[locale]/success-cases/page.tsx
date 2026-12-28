import Image from "next/image";
import Link from "next/link";
import { generatePageBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { successCases } from "@/lib/success-cases";
import { getTranslations, setRequestLocale } from "next-intl/server";

const PAGE_PATH = "/success-cases";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const { alternates, openGraphHref } = buildLocaleSeo(locale, PAGE_PATH);
  return {
    title: "Success Cases – Real Localization Projects with LocalePack",
    description:
      "Real-world case studies of developers who used LocalePack to translate their apps and Chrome extensions into 52 languages — and grew international traffic and discoverability as a result.",
    alternates,
    openGraph: {
      title: "Success Cases – Real Localization Projects with LocalePack",
      description:
        "Real-world case studies of developers who used LocalePack to translate their apps and Chrome extensions into 52 languages — and grew international traffic as a result.",
      ...openGraphHref,
    },
  };
}

export default async function SuccessCasesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tBreadcrumbs = await getTranslations("breadcrumbs");
  const breadcrumbList = generatePageBreadcrumbList(
    tBreadcrumbs("successCases"),
    "/success-cases",
    { home: tBreadcrumbs("home") },
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbList) }}
      />
      <div className="section-container py-16 md:py-24">
        {/* Header */}
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-medium text-primary mb-3">Success Cases</p>
          <h1 className="text-4xl font-bold tracking-tight mb-4">Success Cases</h1>
          <p className="text-lg text-muted-foreground">
            Real projects that used LocalePack to translate their app into up to 52 languages — and
            what it did for their international reach, SEO, and discoverability.
          </p>
        </div>

        {/* Card grid — 3 per row */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {successCases.map(item => (
            <article
              key={item.slug}
              className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/50"
            >
              <div className="relative aspect-video overflow-hidden bg-muted">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="mb-2 text-lg font-semibold leading-snug">
                  <Link
                    href={`/success-cases/${item.slug}`}
                    className="transition-colors hover:text-primary after:absolute after:inset-0"
                  >
                    {item.title}
                  </Link>
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
