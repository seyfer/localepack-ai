import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import OrderClient from "./order-client";

interface OrderPageProps {
  params: Promise<{ locale: string; uuid: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "order" });
  return {
    title: `${t("title")} | LocalePack`,
    description: t("description"),
  };
}

export default async function OrderPage({ params }: OrderPageProps) {
  const { locale, uuid } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<OrderSkeleton />}>
      <OrderClient uuid={uuid} />
    </Suspense>
  );
}

function OrderSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto max-w-2xl px-4 py-4">
          <div className="h-8 w-32 animate-pulse rounded bg-muted" />
        </div>
      </header>
      <main className="mx-auto max-w-2xl space-y-8 px-4 py-8">
        <div className="space-y-4 text-center">
          <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-muted" />
          <div className="mx-auto h-8 w-48 animate-pulse rounded bg-muted" />
          <div className="mx-auto h-5 w-64 animate-pulse rounded bg-muted" />
        </div>
        <div className="h-6 animate-pulse rounded-full bg-muted" />
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
        <div className="h-12 animate-pulse rounded-lg bg-muted" />
      </main>
    </div>
  );
}
