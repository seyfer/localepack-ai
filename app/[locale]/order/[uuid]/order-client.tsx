"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ordersApi } from "@/lib/api/orders";
import { useTranslationsStatus, type LanguageStatus } from "@/lib/hooks/use-translations-status";
import { translateServerError } from "@/lib/server-errors";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Info,
  Link as LinkIcon,
  Loader2,
  Package,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { useTranslations } from "next-intl";

interface OrderClientProps {
  uuid: string;
}

export default function OrderClient({ uuid }: OrderClientProps) {
  const t = useTranslations("order");
  const tCommon = useTranslations("common");
  const tServer = useTranslations("server");

  // Use state to avoid hydration mismatch - window.location is only available on client
  const [orderUrl, setOrderUrl] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  useEffect(() => {
    setOrderUrl(window.location.href);
  }, []);

  const handleRetry = async () => {
    setIsRetrying(true);
    setRetryError(null);
    ordersApi.setOrderUUID(uuid);
    try {
      await ordersApi.retryOrder(uuid);
      window.location.reload();
    } catch {
      setRetryError(t("status.failed.retryError"));
      setIsRetrying(false);
    }
  };

  const {
    orderStatus,
    completedCount,
    totalCount,
    percentage,
    languages,
    isZipReady,
    isPreparingZip,
    isLoading,
    error,
    downloadError,
    isDownloading,
    downloadZip,
    refresh,
  } = useTranslationsStatus(uuid);

  const getStatusIcon = (status: LanguageStatus) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "processing":
        return <Loader2 className="h-4 w-4 animate-spin text-primary" />;
      case "error":
        return <XCircle className="h-4 w-4 text-destructive" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getHeaderContent = () => {
    if (orderStatus === "FAILED") {
      return {
        icon: <XCircle className="h-12 w-12 text-destructive" />,
        title: t("status.failed.title"),
        subtitle: t("status.failed.subtitle"),
      };
    }
    if (orderStatus === "CANCELED") {
      return {
        icon: <XCircle className="h-12 w-12 text-muted-foreground" />,
        title: t("status.canceled.title"),
        subtitle: t("status.canceled.subtitle"),
      };
    }
    if (isZipReady) {
      return {
        icon: <CheckCircle2 className="h-12 w-12 text-green-500" />,
        title: t("status.complete.title"),
        subtitle: t("status.complete.subtitle"),
      };
    }
    if (isPreparingZip) {
      return {
        icon: <Loader2 className="h-12 w-12 animate-spin text-primary" />,
        title: t("status.preparingZip.title"),
        subtitle: t("status.preparingZip.subtitle"),
      };
    }
    return {
      icon: <Clock className="h-12 w-12 text-primary" />,
      title: t("status.inProgress.title"),
      subtitle: t("status.inProgress.subtitle"),
    };
  };

  const headerContent = getHeaderContent();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border">
          <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="group flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground transition-colors group-hover:bg-primary">
                <Package className="h-4 w-4 text-background" />
              </div>
              <span className="text-lg font-semibold tracking-tight">{tCommon("brandName")}</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">{t("status.loading")}</p>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border">
          <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="group flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground transition-colors group-hover:bg-primary">
                <Package className="h-4 w-4 text-background" />
              </div>
              <span className="text-lg font-semibold tracking-tight">{tCommon("brandName")}</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-2xl px-4 py-8">
          <Card className="border-destructive/20 bg-destructive/5">
            <CardContent className="p-8 text-center">
              <AlertCircle className="mx-auto mb-4 h-12 w-12 text-destructive" />
              <h2 className="mb-2 text-xl font-semibold">{t("error.title")}</h2>
              <p className="mb-6 text-muted-foreground">{translateServerError(tServer, error)}</p>
              <Button onClick={refresh}>
                <RefreshCw className="mr-2 h-4 w-4" />
                {t("error.retry")}
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-2xl flex-col items-start gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="group flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground transition-colors group-hover:bg-primary">
              <Package className="h-4 w-4 text-background" />
            </div>
            <span className="text-lg font-semibold tracking-tight">{tCommon("brandName")}</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("backToHome")}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-8 px-4 py-8">
        {/* Status Header */}
        <section className="space-y-4 text-center">
          {headerContent.icon}
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{headerContent.title}</h1>
            <p className="mt-1 text-muted-foreground">{headerContent.subtitle}</p>
          </div>
        </section>

        {/* Progress Bar */}
        {orderStatus !== "FAILED" && orderStatus !== "CANCELED" && (
          <section className="space-y-3">
            <div className="relative h-6 overflow-hidden rounded-full bg-secondary">
              {isPreparingZip && !isZipReady ? (
                <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
              ) : (
                <div
                  className={cn(
                    "h-full transition-all duration-500 ease-out",
                    isZipReady ? "bg-green-500" : "bg-gradient-to-r from-primary to-primary/80",
                  )}
                  style={{ width: `${percentage}%` }}
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-foreground mix-blend-difference">
                  {percentage}%
                </span>
              </div>
            </div>
            <p className="text-center text-sm text-muted-foreground">
              {t("progress.count", { completed: completedCount, total: totalCount })}
            </p>
          </section>
        )}

        {/* Language Status Grid */}
        {orderStatus !== "FAILED" && orderStatus !== "CANCELED" && languages.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">{t("languages.title")}</h2>
            <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pr-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {languages.map(lang => (
                <div
                  key={lang.code}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border p-3 transition-colors sm:p-2",
                    lang.status === "completed" && "border-green-500/30 bg-green-500/5",
                    lang.status === "processing" && "border-primary/30 bg-primary/5",
                    lang.status === "pending" && "border-border",
                    lang.status === "error" && "border-destructive/30 bg-destructive/5",
                  )}
                >
                  {getStatusIcon(lang.status)}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{lang.nativeName}</p>
                    <p className="truncate text-xs text-muted-foreground">{lang.code}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Download Section */}
        {orderStatus !== "FAILED" && orderStatus !== "CANCELED" && (
          <section className="space-y-4">
            {isPreparingZip && !isZipReady && (
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t("download.preparing")}</span>
              </div>
            )}

            {downloadError && (
              <div className="flex items-center justify-center gap-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span>{translateServerError(tServer, downloadError)}</span>
              </div>
            )}

            <Button
              className={cn(
                "w-full text-base font-semibold",
                isZipReady && !isDownloading && "bg-green-600 hover:bg-green-700",
              )}
              size="lg"
              onClick={downloadZip}
              disabled={!isZipReady || isDownloading}
            >
              {isDownloading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {t("download.downloading")}
                </>
              ) : (
                <>
                  <Download className="mr-2 h-5 w-5" />
                  {t("download.button")}
                </>
              )}
            </Button>

            {isZipReady && (
              <Card className="bg-secondary/50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Package className="mt-0.5 h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{t("download.zipContains.title")}</p>
                      <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                        <li>{t("download.zipContains.files", { count: totalCount })}</li>
                        <li>{t("download.zipContains.ready")}</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </section>
        )}

        {/* Failed State */}
        {orderStatus === "FAILED" && (
          <Card className="border-destructive/20 bg-destructive/5">
            <CardContent className="p-6 text-center">
              <p className="mb-4 text-muted-foreground">{t("status.failed.message")}</p>
              {retryError && <p className="mb-4 text-sm text-destructive">{retryError}</p>}
              <Button onClick={handleRetry} disabled={isRetrying}>
                {isRetrying ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("status.failed.retrying")}
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    {t("status.failed.retry")}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Canceled State */}
        {orderStatus === "CANCELED" && (
          <Card className="border-muted-foreground/20 bg-muted/5">
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground">{t("status.canceled.message")}</p>
            </CardContent>
          </Card>
        )}

        {/* Info Messages */}
        {orderStatus !== "FAILED" && orderStatus !== "CANCELED" && !isZipReady && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 text-primary" />
                <div className="text-sm">
                  <p className="font-medium text-foreground">{t("info.canClose.title")}</p>
                  <p className="mt-1 text-muted-foreground">{t("info.canClose.description")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Order URL */}
        <Card className="bg-secondary/30">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <LinkIcon className="mt-0.5 h-5 w-5 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-sm font-medium text-muted-foreground">
                  {t("orderUrl.label")}
                </p>
                {orderUrl ? (
                  <p className="select-all break-all rounded border border-border bg-background/50 px-3 py-2 font-mono text-sm">
                    {orderUrl}
                  </p>
                ) : (
                  <div className="h-10 animate-pulse rounded border border-border bg-muted" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
