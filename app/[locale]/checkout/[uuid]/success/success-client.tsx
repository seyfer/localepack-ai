"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/logo";
import { CheckCircle, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

interface SuccessClientProps {
  uuid: string;
}

export default function SuccessClient({ uuid }: SuccessClientProps) {
  const t = useTranslations("checkoutSuccess");
  const router = useRouter();
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (countdown <= 0) {
      router.replace(`/order/${uuid}`);
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, router, uuid]);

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
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20">
            <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">{t("heading")}</h1>
            <p className="text-muted-foreground">{t("description")}</p>
          </div>

          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>
              {t("redirectingTo")} ({countdown}s)
            </span>
          </div>

          <Link
            href={`/order/${uuid}`}
            className="inline-block text-sm text-primary underline-offset-4 hover:underline"
          >
            {t("manualRedirect")}
          </Link>
        </div>
      </main>
    </div>
  );
}
