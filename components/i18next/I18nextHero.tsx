"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, DollarSign, FileJson, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { v4 as uuidv4 } from "uuid";

interface I18nextHeroProps {
  onOpenExample: () => void;
}

const I18nextHero = ({ onOpenExample }: I18nextHeroProps) => {
  const t = useTranslations("i18next.hero");
  const tc = useTranslations("common");
  const router = useRouter();

  const handleTryItNow = () => {
    const uuid = uuidv4();
    router.push(`/checkout/i18next/${uuid}`);
  };

  return (
    <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
      <div className="absolute inset-0 subtle-grid opacity-50" />
      <div className="absolute top-20 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />

      <div className="section-container relative">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Column */}
          <div className="space-y-8">
            <Badge variant="secondary" className="px-3 py-1 text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mr-2 inline-block" />
              {t("badge")}
            </Badge>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
                {t("title")} <span className="text-primary">{t("titleHighlight")}</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground max-w-lg">
                {t("description")}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="font-semibold text-base px-8 orange-glow animate-pulse-glow"
                onClick={handleTryItNow}
              >
                {tc("tryItNow")}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="font-semibold text-base px-8"
                onClick={onOpenExample}
              >
                {tc("seeExample")}
              </Button>
            </div>

            {/* Trust Bullets */}
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 pt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="w-4 h-4 text-primary" />
                <span>{t("trustBullets.icuSafe")}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FileJson className="w-4 h-4 text-primary" />
                <span>{t("trustBullets.formats")}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <DollarSign className="w-4 h-4 text-primary" />
                <span>{t("trustBullets.pricing")}</span>
              </div>
            </div>
          </div>

          {/* Right Column - Code Preview */}
          <div className="relative animate-slide-in-right" style={{ animationDelay: "0.2s" }}>
            <div className="code-block rounded-xl p-6 shadow-2xl border border-border/10">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-4 text-xs text-code-text/60 font-mono">
                  locales/en/common.json
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm font-mono">
                <div>
                  <div className="text-primary/80 text-xs mb-2 font-sans font-medium">
                    {t("codePreview.source")}
                  </div>
                  <pre className="text-code-text leading-relaxed text-xs">
                    {`{
  "HomePage": {
    "title": "Welcome",
    "cta": "Get Started",
    "items": "{count, plural,
      one {# item}
      other {# items}}"
  }
}`}
                  </pre>
                </div>
                <div>
                  <div className="text-primary/80 text-xs mb-2 font-sans font-medium">
                    {t("codePreview.output")}
                  </div>
                  <pre className="text-code-text leading-relaxed text-xs">
                    {`{
  "HomePage": {
    "title": "Willkommen",
    "cta": "Loslegen",
    "items": "{count, plural,
      one {# Artikel}
      other {# Artikel}}"
  }
}`}
                  </pre>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-4 -right-4 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-mono text-sm shadow-lg">
              {tc("localesCount", { count: 52 })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default I18nextHero;
