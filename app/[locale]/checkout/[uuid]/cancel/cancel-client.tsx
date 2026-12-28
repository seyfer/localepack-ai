"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { ArrowLeft, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";

interface CancelClientProps {
  uuid: string;
  checkoutBasePath?: string;
}

export default function CancelClient({ uuid, checkoutBasePath }: CancelClientProps) {
  const t = useTranslations("checkoutCancel");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto max-w-2xl px-4 py-4">
          <Link href="/">
            <Logo size="md" />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4">
        <div className="mx-auto max-w-md space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <XCircle className="h-8 w-8 text-muted-foreground" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">{t("heading")}</h1>
            <p className="text-muted-foreground">{t("description")}</p>
          </div>

          <p className="text-sm text-muted-foreground">{t("settingsPreserved")}</p>

          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href={checkoutBasePath ?? `/checkout/${uuid}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("returnToCheckout")}
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
