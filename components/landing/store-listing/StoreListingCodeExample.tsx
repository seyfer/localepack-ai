import { useTranslations } from "next-intl";

const folderStructure = `_locales/
├── en/
│   └── messages.json
├── de/
│   └── messages.json
├── fr/
│   └── messages.json
└── ja/
    └── messages.json`;

const messagesJson = `{
  "appName": {
    "message": "Dark Mode",
    "description": "Extension name (max 75)"
  },
  "shortDesc": {
    "message": "Turn on Dark Mode...",
    "description": "Short desc (max 132)"
  },
  "storeDesc": {
    "message": "🔥 Experience the...",
    "description": "Store desc (max 16000)"
  }
}`;

const manifestJson = `{
  "name": "__MSG_appName__",
  "description": "__MSG_shortDesc__",
  "default_locale": "en",
  "version": "1.0.0"
}`;

const StoreListingCodeExample = () => {
  const t = useTranslations("storeListing.codeExample");

  return (
    <section className="py-20 lg:py-32">
      <div className="section-container">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-3xl mx-auto">
            {t("descriptionPart1")}{" "}
            <code className="text-primary font-mono text-sm">_locales/</code>{" "}
            {t("descriptionPart2")}{" "}
            <code className="text-primary font-mono text-sm">manifest.json</code>{" "}
            {t("descriptionPart3")}{" "}
            <code className="text-primary font-mono text-sm">__MSG_*__</code>{" "}
            {t("descriptionPart4")}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <div>
            <div className="text-sm font-medium text-muted-foreground mb-3">
              {t("folderStructureLabel")}
            </div>
            <div className="code-block rounded-xl p-4 sm:p-6 shadow-lg border border-border/10 overflow-x-auto">
              <pre className="whitespace-pre text-code-text text-[11px] sm:text-sm">
                {folderStructure}
              </pre>
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-muted-foreground mb-3">
              {t("messagesJsonLabel")}
            </div>
            <div className="code-block rounded-xl p-4 sm:p-6 shadow-lg border border-border/10 overflow-x-auto">
              <pre className="whitespace-pre text-code-text text-[11px] sm:text-sm">
                {messagesJson}
              </pre>
            </div>
          </div>

          <div>
            <div className="text-sm font-medium text-muted-foreground mb-3">
              {t("manifestJsonLabel")}
            </div>
            <div className="code-block rounded-xl p-4 sm:p-6 shadow-lg border border-border/10 overflow-x-auto">
              <pre className="whitespace-pre text-code-text text-[11px] sm:text-sm">
                {manifestJson}
              </pre>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-card border border-border rounded-xl p-5 text-center">
            <div className="text-xs text-muted-foreground mb-1">{t("charLimits.appName")}</div>
            <code className="text-sm font-semibold text-primary">
              {t("charLimits.appNameLimit")}
            </code>
          </div>
          <div className="bg-card border border-border rounded-xl p-5 text-center">
            <div className="text-xs text-muted-foreground mb-1">{t("charLimits.shortDesc")}</div>
            <code className="text-sm font-semibold text-primary">
              {t("charLimits.shortDescLimit")}
            </code>
          </div>
          <div className="bg-card border border-border rounded-xl p-5 text-center">
            <div className="text-xs text-muted-foreground mb-1">{t("charLimits.storeDesc")}</div>
            <code className="text-sm font-semibold text-primary">
              {t("charLimits.storeDescLimit")}
            </code>
          </div>
        </div>

        <p className="text-muted-foreground text-sm text-center max-w-2xl mx-auto">
          {t("footerNote")}
        </p>
      </div>
    </section>
  );
};

export default StoreListingCodeExample;
