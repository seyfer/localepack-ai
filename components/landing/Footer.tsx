"use client";

import { useEffect, useState } from "react";
import { Separator } from "@/components/ui/separator";
import { Link } from "@/i18n/navigation";
import { Package } from "lucide-react";
import { useTranslations } from "next-intl";

const Footer = () => {
  const t = useTranslations("common");
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const links = [
    { labelKey: "blogLink", href: "/guides" },
    { labelKey: "privacyLink", href: "/privacy" },
    { labelKey: "termsLink", href: "/terms" },
    { labelKey: "supportLink", href: "/support" },
  ];

  return (
    <footer className="py-12 bg-secondary/30">
      <div className="section-container">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center">
              <Package className="w-4 h-4 text-background" />
            </div>
            <span className="font-semibold tracking-tight">{t("brandName")}</span>
          </div>

          {/* Links */}
          <nav className="flex items-center gap-6">
            {links.map(link => (
              <Link
                key={link.labelKey}
                href={link.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {t(link.labelKey)}
              </Link>
            ))}
          </nav>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-muted-foreground">
            {t("copyright", { year: year ?? "2025" })}
          </p>
          <p className="text-xs text-muted-foreground">
            {t("translatedWith")}{" "}
            <a
              href={process.env.NEXT_PUBLIC_BASE_URL ?? "https://localepack.app"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
            >
              <img
                src="/assets/logo-icon.svg"
                alt="LocalePack logo"
                className="inline-block h-3.5 w-3.5 rounded-sm"
              />
              <span className="underline">{t("brandName")}</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
