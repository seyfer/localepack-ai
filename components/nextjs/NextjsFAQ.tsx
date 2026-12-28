"use client";

import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useTranslations } from "next-intl";

const NextjsFAQ = () => {
  const t = useTranslations("nextjs.faq");
  const tc = useTranslations("common");

  const faqs = [
    { question: t("items.formats.question"), answer: t("items.formats.answer") },
    { question: t("items.icuPlurals.question"), answer: t("items.icuPlurals.answer") },
    { question: t("items.nestedJson.question"), answer: t("items.nestedJson.answer") },
    { question: t("items.placeholders.question"), answer: t("items.placeholders.answer") },
    { question: t("items.pricing.question"), answer: t("items.pricing.answer") },
    { question: t("items.translationTime.question"), answer: t("items.translationTime.answer") },
    { question: t("items.outputFormat.question"), answer: t("items.outputFormat.answer") },
    {
      question: t("items.browserExtensions.question"),
      answer: t("items.browserExtensions.answer"),
    },
  ];

  const browserLinks = [
    { name: tc("chromeLink"), href: "/" },
    { name: tc("firefoxLink"), href: "/firefox" },
    { name: tc("edgeLink"), href: "/edge" },
    { name: tc("operaLink"), href: "/opera" },
    { name: tc("safariLink"), href: "/safari" },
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

          {/* Cross-links to browser pages */}
          <div className="mt-12 text-center">
            <p className="text-sm text-muted-foreground mb-3">{t("browserLinksTitle")}</p>
            <div className="flex flex-wrap justify-center gap-3">
              {browserLinks.map(b => (
                <Link
                  key={b.href}
                  href={b.href}
                  className="text-sm text-primary hover:underline font-medium"
                >
                  {b.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NextjsFAQ;
