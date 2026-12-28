import { Suspense } from "react";
import SuccessClient from "@/app/[locale]/checkout/[uuid]/success/success-client";
import { getTranslations, setRequestLocale } from "next-intl/server";

interface SuccessPageProps {
  params: Promise<{ locale: string; uuid: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "checkoutSuccess" });
  return {
    title: `${t("title")} | LocalePack`,
    description: t("description"),
  };
}

export default async function VueCheckoutSuccessPage({ params }: SuccessPageProps) {
  const { locale, uuid } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<SuccessSkeleton />}>
      <SuccessClient uuid={uuid} />
    </Suspense>
  );
}

function SuccessSkeleton() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="mx-auto max-w-md space-y-6 px-4 text-center">
        <div className="mx-auto h-16 w-16 animate-pulse rounded-full bg-muted" />
        <div className="mx-auto h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="mx-auto h-5 w-72 animate-pulse rounded bg-muted" />
        <div className="mx-auto h-4 w-40 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
