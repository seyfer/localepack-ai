"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

const StoreListingFAQ = () => {
  const t = useTranslations("storeListing.faq");

  const faqs = [
    {
      question: t("items.differenceVsExtension.question"),
      answer: t("items.differenceVsExtension.answer"),
    },
    { question: t("items.charLimits.question"), answer: t("items.charLimits.answer") },
    {
      question: t("items.uploadTranslations.question"),
      answer: t("items.uploadTranslations.answer"),
    },
    {
      question: t("items.storeDescManifest.question"),
      answer: t("items.storeDescManifest.answer"),
    },
    { question: t("items.pricing.question"), answer: t("items.pricing.answer") },
    { question: t("items.emojiFormatting.question"), answer: t("items.emojiFormatting.answer") },
    {
      question: t("items.supportedLanguages.question"),
      answer: t("items.supportedLanguages.answer"),
    },
    {
      question: t("items.inExtensionStrings.question"),
      answer: t("items.inExtensionStrings.answer"),
    },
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
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border border-border rounded-xl px-6 data-[state=open]:bg-secondary/30"
              >
                <AccordionTrigger className="text-left font-medium py-5 hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Cross-links */}
          <div className="mt-12 text-center">
            <p className="text-sm text-muted-foreground mb-3">{t("crossLinksTitle")}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/" className="text-sm text-primary hover:underline font-medium">
                {t("crossLinks.chromeExtension")}
              </Link>
              <Link href="/nextjs" className="text-sm text-primary hover:underline font-medium">
                {t("crossLinks.nextjs")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StoreListingFAQ;
