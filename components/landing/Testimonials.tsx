"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useBrowser } from "@/contexts/BrowserContext";
import { FolderArchive, Languages, LucideIcon, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";

const Testimonials = () => {
  const t = useTranslations("testimonials");
  const browser = useBrowser();

  const testimonialKeys = ["quote1", "quote2", "quote3"];

  const stats: { icon: LucideIcon; value: string; labelKey: string }[] = [
    { icon: Languages, value: "52", labelKey: "localesSupported" },
    { icon: ShieldCheck, value: "100%", labelKey: "placeholderSafe" },
    { icon: FolderArchive, value: "ZIP", labelKey: "readyToShip" },
  ];

  return (
    <section className="py-20 lg:py-32 bg-secondary/30">
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {testimonialKeys.map((key, index) => (
            <Card key={index} className="border-border/50 bg-background">
              <CardContent className="p-6">
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  &ldquo;{key === "quote2" ? browser.testimonialQuote : t(`quotes.${key}.text`)}
                  &rdquo;
                </p>
                <div>
                  <p className="font-semibold text-sm">{t(`quotes.${key}.author`)}</p>
                  <p className="text-xs text-muted-foreground">{t(`quotes.${key}.role`)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats Row */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-8 sm:gap-16">
          {stats.map(stat => (
            <div key={stat.labelKey} className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <stat.icon className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{t(`stats.${stat.labelKey}`)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
