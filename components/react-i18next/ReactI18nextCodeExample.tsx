"use client";

import { useTranslations } from "next-intl";

const ReactI18nextCodeExample = () => {
  const t = useTranslations("reactI18next.codeExample");

  const infoCards = [
    { label: t("infoCards.runtime"), value: "t()" },
    { label: t("infoCards.config"), value: "i18next.init()" },
    { label: t("infoCards.placeholders"), value: "{{variable}}" },
    { label: t("infoCards.plurals"), value: "_one/_other" },
  ];

  return (
    <section className="py-20 lg:py-32">
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t("description")}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <div>
            <h3 className="font-semibold mb-4">{t("folderTitle")}</h3>
            <div className="code-block rounded-xl p-6 shadow-lg border border-border/10">
              <pre className="text-code-text text-sm leading-relaxed font-mono">
                {`locales/
├── en/
│   ├── common.json   ← source namespace
│   └── auth.json
├── de/
│   ├── common.json
│   └── auth.json
├── fr/
│   └── ...
└── ...       (52 locales)`}
              </pre>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">{t("usageTitle")}</h3>
            <div className="code-block rounded-xl p-6 shadow-lg border border-border/10">
              <pre className="text-code-text text-sm leading-relaxed font-mono">
                {`// locales/en/common.json
{
  "welcome": "Hello {{name}}",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}

// After i18next.init({ ns: ['common'] })
i18next.t('common:welcome', { name: 'Ada' });
i18next.t('common:items', { count: 5 });`}
              </pre>
            </div>
          </div>
        </div>

        <div className="mt-8 max-w-5xl mx-auto grid lg:grid-cols-4 gap-4">
          {infoCards.map(item => (
            <div key={item.label} className="bg-secondary/50 rounded-lg p-4 text-center">
              <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
              <p className="font-mono text-sm font-medium">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReactI18nextCodeExample;
