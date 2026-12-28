"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useBrowser } from "@/contexts/BrowserContext";
import {
  CreditCard,
  FileJson,
  FileText,
  FolderArchive,
  LucideIcon,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";

const Features = () => {
  const t = useTranslations("features");
  const browser = useBrowser();

  const features: { icon: LucideIcon; key: string }[] = [
    { icon: FileJson, key: "chromeFormat" },
    { icon: ShieldCheck, key: "placeholderProtection" },
    { icon: FileText, key: "descriptionContext" },
    { icon: FolderArchive, key: "zipExport" },
    { icon: Zap, key: "parallelProcessing" },
    { icon: CreditCard, key: "oneTimePayment" },
  ];

  return (
    <section className="py-20 lg:py-32 bg-secondary/30">
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t("description", { extensionTermSingular: browser.extensionTermSingular })}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(feature => (
            <Card
              key={feature.key}
              className="border-border/50 bg-background hover:border-primary/30 transition-colors group"
            >
              <CardContent className="p-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">
                  {t(`items.${feature.key}.title`, { browserName: browser.name })}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {t(`items.${feature.key}.description`, {
                    extensionTermSingular: browser.extensionTermSingular,
                  })}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
