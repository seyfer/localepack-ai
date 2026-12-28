"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { useBrowser } from "@/contexts/BrowserContext";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

const FAQ = () => {
  const t = useTranslations("faq");
  const browser = useBrowser();

  const faqKeys = [
    { key: "fileFormat", comingSoon: false },
    { key: "placeholders", comingSoon: false },
    { key: "pricing", comingSoon: false },
    { key: "translationTime", comingSoon: false },
    { key: "fileStorage", comingSoon: false },
    { key: "supportedLanguages", comingSoon: false },
    { key: "otherBrowsers", comingSoon: false },
  ];

  return (
    <section id="faq" className="py-20 lg:py-32">
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t("description")}</p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqKeys.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border border-border rounded-xl px-6 data-[state=open]:bg-secondary/30"
              >
                <AccordionTrigger className="text-left font-medium py-5 hover:no-underline">
                  <span className="flex items-center gap-3">
                    {t(`items.${faq.key}.question`, { browserName: browser.name })}
                    {faq.comingSoon && (
                      <Badge variant="secondary" className="text-xs">
                        {t("comingSoon")}
                      </Badge>
                    )}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                  {faq.key === "otherBrowsers" ? (
                    <div>
                      <p className="mb-3">{t("items.otherBrowsers.answer")}</p>
                      <div className="flex flex-wrap gap-2">
                        {browser.otherBrowsers.map(b => (
                          <Link
                            key={b.path}
                            href={b.path}
                            className="text-primary hover:underline font-medium"
                          >
                            {b.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : (
                    t(`items.${faq.key}.answer`, {
                      extensionTermSingular: browser.extensionTermSingular,
                      storeName: browser.storeName,
                    })
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
