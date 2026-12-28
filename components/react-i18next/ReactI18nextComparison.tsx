"use client";

import { Check, Minus, X } from "lucide-react";
import { useTranslations } from "next-intl";

type CellValue = boolean | "partial" | string;

const renderCell = (value: CellValue) => {
  if (value === true) return <Check className="w-5 h-5 text-primary mx-auto" />;
  if (value === false) return <X className="w-5 h-5 text-muted-foreground/50 mx-auto" />;
  if (value === "partial") return <Minus className="w-5 h-5 text-muted-foreground mx-auto" />;
  return <span className="text-sm">{value}</span>;
};

const ReactI18nextComparison = () => {
  const t = useTranslations("reactI18next.comparison");
  const tc = useTranslations("comparison");

  const comparisonData: Array<{
    dimension: string;
    localePack: CellValue;
    manual: CellValue;
    tms: CellValue;
  }> = [
    {
      dimension: t("rows.setupTime"),
      localePack: t("values.twoMinutes"),
      manual: t("values.hoursPerLanguage"),
      tms: t("values.thirtyMinutes"),
    },
    { dimension: t("rows.costTransparency"), localePack: true, manual: true, tms: false },
    { dimension: t("rows.nestedJson"), localePack: true, manual: "partial", tms: true },
    { dimension: t("rows.icuSafety"), localePack: true, manual: false, tms: "partial" },
    {
      dimension: t("rows.speed"),
      localePack: t("values.lessThanFiveMin"),
      manual: t("values.weeks"),
      tms: t("values.hours"),
    },
    {
      dimension: t("rows.bestFor"),
      localePack: t("values.i18nextApps"),
      manual: t("values.smallProjects"),
      tms: t("values.enterpriseCms"),
    },
  ];

  return (
    <section className="py-20 lg:py-32">
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t("description")}</p>
        </div>

        <div className="max-w-4xl mx-auto overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-4 px-4 font-medium text-muted-foreground" />
                <th className="py-4 px-4 text-center">
                  <div className="font-semibold text-primary">{tc("columns.localePack")}</div>
                </th>
                <th className="py-4 px-4 text-center">
                  <div className="font-medium text-muted-foreground">
                    {tc("columns.manualTranslation")}
                  </div>
                </th>
                <th className="py-4 px-4 text-center">
                  <div className="font-medium text-muted-foreground">
                    {tc("columns.genericTms")}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {comparisonData.map((row, index) => (
                <tr
                  key={row.dimension}
                  className={`border-b border-border/50 ${index % 2 === 0 ? "bg-secondary/20" : ""}`}
                >
                  <td className="py-4 px-4 text-sm font-medium">{row.dimension}</td>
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

export default ReactI18nextComparison;
