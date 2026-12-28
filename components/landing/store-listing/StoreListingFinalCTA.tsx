"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "@/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { v4 as uuidv4 } from "uuid";

const StoreListingFinalCTA = () => {
  const router = useRouter();
  const t = useTranslations("storeListing.finalCta");

  const handleTryItNow = () => {
    const uuid = uuidv4();
    router.push(`/checkout/browser/${uuid}?tab=store-listing`);
  };

  return (
    <section className="py-20 lg:py-32 bg-card border-y border-border relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 subtle-grid" />
      </div>
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />

      <div className="section-container relative">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-6 text-foreground">
            {t("title")}
          </h2>
          <p className="text-lg text-muted-foreground mb-8">{t("description")}</p>
          <Button
            onClick={handleTryItNow}
            size="lg"
            className="font-semibold text-base px-10 bg-primary hover:bg-orange-glow text-primary-foreground"
          >
            {t("tryLocalePack")}
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default StoreListingFinalCTA;
