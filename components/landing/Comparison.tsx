"use client";

import { useBrowser } from "@/contexts/BrowserContext";
import { Check, Minus, X } from "lucide-react";
import { useTranslations } from "next-intl";

const Comparison = () => {
  const t = useTranslations("comparison");
  const browser = useBrowser();

  const comparisonData = [
    {
      dimensionKey: "setupTime",
      localePack: t("values.twoMinutes"),
      manual: t("values.hoursPerLanguage"),
      tms: t("values.thirtyMinutes"),
    },
    {
      dimensionKey: "costTransparency",
      localePack: true,
      manual: true,
      tms: false,
    },
    {
      dimensionKey: "formatSafety",
      localePack: true,
      manual: "partial",
      tms: false,
    },
    {
      dimensionKey: "placeholderProtection",
      localePack: true,
      manual: "partial",
      tms: false,
    },
    {
      dimensionKey: "speed",
      localePack: t("values.lessThanFiveMin"),
      manual: t("values.weeks"),
      tms: t("values.hours"),
    },
    {
      dimensionKey: "bestFor",
      localePack: browser.bestFor,
      manual: t("values.smallProjects"),
      tms: t("values.enterpriseWebApps"),
    },
  ];

  const renderCell = (value: string | boolean) => {
    if (value === true) {
      return <Check className="w-5 h-5 text-primary mx-auto" />;
    }
    if (value === false) {
      return <X className="w-5 h-5 text-muted-foreground/50 mx-auto" />;
    }
    if (value === "partial") {
      return <Minus className="w-5 h-5 text-muted-foreground mx-auto" />;
    }
    return <span className="text-sm">{value}</span>;
  };

  return (
    <section className="py-20 lg:py-32">
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {t("description", { extensionTermSingular: browser.extensionTermSingular })}
          </p>
        </div>

        <div className="max-w-4xl mx-auto overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-4 px-4 font-medium text-muted-foreground"></th>
                <th className="py-4 px-4 text-center">
                  <div className="font-semibold text-primary">{t("columns.localePack")}</div>
                </th>
                <th className="py-4 px-4 text-center">
                  <div className="font-medium text-muted-foreground">
                    {t("columns.manualTranslation")}
                  </div>
                </th>
                <th className="py-4 px-4 text-center">
                  <div className="font-medium text-muted-foreground">{t("columns.genericTms")}</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonData.map((row, index) => (
                <tr
                  key={row.dimensionKey}
                  className={`border-b border-border/50 ${
                    index % 2 === 0 ? "bg-secondary/20" : ""
                  }`}
                >
                  <td className="py-4 px-4 text-sm font-medium">
                    {t(`rows.${row.dimensionKey}`, { browserName: browser.name })}
                  </td>
                  <td className="py-4 px-4 text-center font-medium">
                    {renderCell(row.localePack)}
                  </td>
                  <td className="py-4 px-4 text-center text-muted-foreground">
                    {renderCell(row.manual)}
                  </td>
                  <td className="py-4 px-4 text-center text-muted-foreground">
                    {renderCell(row.tms)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default Comparison;
