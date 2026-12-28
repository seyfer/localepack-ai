"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { successCases } from "@/lib/success-cases";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

const SuccessCases = () => {
  const t = useTranslations("successCasesSection");

  return (
    <section className="py-20 lg:py-32">
      <div className="section-container">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t("subtitle")}</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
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
                  sizes="(max-width: 640px) 100vw, 24rem"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="mb-1.5 text-sm font-semibold leading-snug">
                  <Link
                    href={`/success-cases/${item.slug}`}
                    className="transition-colors hover:text-primary after:absolute after:inset-0"
                  >
                    {item.title}
                  </Link>
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground line-clamp-3">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/success-cases"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            {t("viewAll")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default SuccessCases;
