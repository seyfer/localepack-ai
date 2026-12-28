"use client";

import { Card, CardContent } from "@/components/ui/card";
import { FolderArchive, Languages, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";

const ReactI18nextTestimonials = () => {
  const t = useTranslations("reactI18next.testimonials");

  const testimonials = [
    {
      quote: t("quotes.quote1.text"),
      author: t("quotes.quote1.author"),
      role: t("quotes.quote1.role"),
    },
    {
      quote: t("quotes.quote2.text"),
      author: t("quotes.quote2.author"),
      role: t("quotes.quote2.role"),
    },
    {
      quote: t("quotes.quote3.text"),
      author: t("quotes.quote3.author"),
      role: t("quotes.quote3.role"),
    },
  ];

  const stats = [
    { icon: Languages, value: "52", label: t("stats.localesSupported") },
    { icon: ShieldCheck, value: "100%", label: t("stats.placeholderPluralSafe") },
    { icon: FolderArchive, value: "ZIP", label: t("stats.namespaceZip") },
  ];

  return (
    <section className="py-20 lg:py-32 bg-secondary/30">
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="border-border/50 bg-background">
              <CardContent className="p-6">
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>
                <div>
                  <p className="font-semibold text-sm">{testimonial.author}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-8 sm:gap-16">
          {stats.map(stat => (
            <div key={stat.label} className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <stat.icon className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReactI18nextTestimonials;
