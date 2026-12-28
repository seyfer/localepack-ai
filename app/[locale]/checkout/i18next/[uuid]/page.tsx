import { Suspense } from "react";
import CheckoutClient from "@/app/[locale]/checkout/[uuid]/checkout-client";
import { getTranslations, setRequestLocale } from "next-intl/server";

interface CheckoutI18nextPageProps {
  params: Promise<{ locale: string; uuid: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "checkout" });
  return {
    title: `${t("title")} | LocalePack`,
    description: t("description"),
  };
}

export default async function CheckoutI18nextPage({ params }: CheckoutI18nextPageProps) {
  const { locale, uuid } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutClient uuid={uuid} checkoutType="i18next" />
    </Suspense>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto max-w-2xl px-4 py-4">
          <div className="h-8 w-32 animate-pulse rounded bg-muted" />
        </div>
      </header>
      <main className="mx-auto max-w-2xl space-y-8 px-4 py-8">
        <div className="space-y-2">
          <div className="h-8 w-32 animate-pulse rounded bg-muted" />
          <div className="h-5 w-64 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-48 animate-pulse rounded-xl border-2 border-dashed border-border bg-muted" />
        <div className="grid grid-cols-2 gap-6">
          <div className="h-24 animate-pulse rounded bg-muted" />
          <div className="h-24 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-64 animate-pulse rounded bg-muted" />
      </main>
    </div>
  );
}
