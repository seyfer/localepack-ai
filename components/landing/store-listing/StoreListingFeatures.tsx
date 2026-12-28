import { Card, CardContent } from "@/components/ui/card";
import { CreditCard, FileText, FolderArchive, ShieldCheck, Store, Zap } from "lucide-react";
import { useTranslations } from "next-intl";

const StoreListingFeatures = () => {
  const t = useTranslations("storeListing.features");

  const features = [
    {
      icon: Store,
      title: t("items.cwsFormatAware.title"),
      description: t("items.cwsFormatAware.description"),
    },
    {
      icon: ShieldCheck,
      title: t("items.charLimitEnforcement.title"),
      description: t("items.charLimitEnforcement.description"),
    },
    {
      icon: FileText,
      title: t("items.marketingQuality.title"),
      description: t("items.marketingQuality.description"),
    },
    {
      icon: FolderArchive,
      title: t("items.zipExport.title"),
      description: t("items.zipExport.description"),
    },
    {
      icon: Zap,
      title: t("items.parallelProcessing.title"),
      description: t("items.parallelProcessing.description"),
    },
    {
      icon: CreditCard,
      title: t("items.oneTimePayment.title"),
      description: t("items.oneTimePayment.description"),
    },
  ];

  return (
    <section className="py-20 lg:py-32 bg-secondary/30">
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t("description")}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(feature => (
            <Card
              key={feature.title}
              className="border-border/50 bg-background hover:border-primary/30 transition-colors group"
            >
              <CardContent className="p-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StoreListingFeatures;
