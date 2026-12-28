"use client";

import { useBrowser } from "@/contexts/BrowserContext";
import { Link } from "@/i18n/navigation";
import { FileJson, FolderOpen, Info } from "lucide-react";
import { useTranslations } from "next-intl";

const FOLDER_STRUCTURE = `_locales/
├── en/
│   └── messages.json   ← default_locale
├── de/
│   └── messages.json
├── fr/
│   └── messages.json
└── ja/
    └── messages.json`;

const MESSAGES_EXAMPLE = `{
  "appName": {
    "message": "My Extension",
    "description": "Extension name"
  },
  "greeting": {
    "message": "Hello, $USER$!",
    "placeholders": {
      "user": { "content": "$1" }
    }
  }
}`;

export default function BrowserTechSection() {
  const browser = useBrowser();
  const { techSection } = browser;
  const t = useTranslations("browserTech");

  return (
    <section className="py-20 lg:py-28 bg-secondary/20">
      <div className="section-container">
        <div className="max-w-5xl mx-auto">
          {/* Heading */}
          <div className="mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-3">
              {t("title", { browserName: browser.name })}
            </h2>
            <p className="text-muted-foreground max-w-2xl">{techSection.formatNote}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Folder structure */}
            <div className="code-block rounded-xl p-5 border border-border/10">
              <div className="flex items-center gap-2 mb-4 text-xs text-muted-foreground font-medium">
                <FolderOpen className="w-4 h-4 text-primary" />
                <span>{t("folderStructureLabel")}</span>
              </div>
              <pre className="text-[hsl(var(--code-text))] text-xs leading-relaxed font-mono">
                {FOLDER_STRUCTURE}
              </pre>
            </div>

            {/* messages.json example */}
            <div className="code-block rounded-xl p-5 border border-border/10">
              <div className="flex items-center gap-2 mb-4 text-xs text-muted-foreground font-medium">
                <FileJson className="w-4 h-4 text-primary" />
                <span>messages.json</span>
              </div>
              <pre className="text-[hsl(var(--code-text))] text-xs leading-relaxed font-mono">
                {MESSAGES_EXAMPLE}
              </pre>
            </div>
          </div>

          {/* Key details row */}
          <div className="mt-6 grid sm:grid-cols-3 gap-4">
            <div className="rounded-lg border border-border/50 bg-background px-4 py-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">
                {t("runtimeApiLabel")}
              </p>
              <code className="text-sm font-mono text-primary">{techSection.i18nApi}</code>
            </div>
            <div className="rounded-lg border border-border/50 bg-background px-4 py-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">
                {t("exampleCallLabel")}
              </p>
              <code className="text-xs font-mono text-foreground break-all">
                {techSection.apiCall}
              </code>
            </div>
            <div className="rounded-lg border border-border/50 bg-background px-4 py-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">
                {t("requiredInManifestLabel")}
              </p>
              <code className="text-sm font-mono text-primary">&quot;default_locale&quot;</code>
            </div>
          </div>

          {/* Chromium compat note (Edge / Opera) */}
          {techSection.chromiumCompatNote && (
            <div className="mt-4 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
              <Info className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">{techSection.chromiumCompatNote}</p>
            </div>
          )}

          {/* Store note */}
          <p className="mt-6 text-sm text-muted-foreground border-l-2 border-primary/30 pl-4">
            {techSection.storeNote}
          </p>

          {/* Blog link */}
          {techSection.blogLink && (
            <div className="mt-4">
              <Link
                href={techSection.blogLink.href}
                className="text-sm font-medium text-primary hover:underline"
              >
                {techSection.blogLink.label}
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
