"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useBrowser } from "@/contexts/BrowserContext";
import { Download, Languages, LucideIcon, Upload } from "lucide-react";
import { useTranslations } from "next-intl";

const HowItWorks = () => {
  const t = useTranslations("howItWorks");
  const browser = useBrowser();

  const steps: { icon: LucideIcon; key: string; step: string }[] = [
    { icon: Upload, key: "upload", step: "01" },
    { icon: Languages, key: "selectLanguages", step: "02" },
    { icon: Download, key: "downloadZip", step: "03" },
  ];

  return (
    <section id="how-it-works" className="py-20 lg:py-32 bg-secondary/30">
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t("description", { extensionTermSingular: browser.extensionTermSingular })}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <Card
              key={step.key}
              className="relative border-border/50 bg-background hover:shadow-lg transition-shadow group"
            >
              <CardContent className="pt-8 pb-6 px-6">
                {/* Step number */}
                <div className="absolute -top-4 left-6 bg-foreground text-background text-xs font-bold px-3 py-1 rounded-full">
                  {step.step}
                </div>

                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <step.icon className="w-6 h-6 text-primary" />
                </div>

                <h3 className="text-xl font-semibold mb-3">{t(`steps.${step.key}.title`)}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {t(`steps.${step.key}.description`, {
                    extensionTermSingular: browser.extensionTermSingular,
                  })}
                </p>

                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 border-t-2 border-dashed border-border" />
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
