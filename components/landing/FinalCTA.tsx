"use client";

import { Button } from "@/components/ui/button";
import { useBrowser } from "@/contexts/BrowserContext";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

const FinalCTA = () => {
  const t = useTranslations("finalCta");
  const tCommon = useTranslations("common");
  const browser = useBrowser();

  return (
    <section className="py-20 lg:py-32 bg-card border-y border-border relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 subtle-grid" />
      </div>

      {/* Orange accent */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />

      <div className="section-container relative">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-6 text-foreground">
            {t("title", { extensionTermSingular: browser.extensionTermSingular })}
          </h2>
          <p className="text-lg text-muted-foreground mb-8">{t("description")}</p>
          <Button
            asChild
            size="lg"
            className="font-semibold text-base px-10 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <a href="#pricing">
              {tCommon("tryLocalePack")}
              <ArrowRight className="ml-2 w-4 h-4" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
