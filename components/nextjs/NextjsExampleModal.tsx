"use client";

import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FolderArchive } from "lucide-react";
import { useTranslations } from "next-intl";

interface NextjsExampleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const NextjsExampleModal = ({ open, onOpenChange }: NextjsExampleModalProps) => {
  const t = useTranslations("nextjs.exampleModal");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-8 mt-6">
          {/* Before/After */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary">{t("inputLabel")}</Badge>
                <span className="text-sm text-muted-foreground font-mono">{t("inputFile")}</span>
              </div>
              <div className="code-block rounded-lg p-4 text-sm font-mono overflow-x-auto">
                <pre className="text-code-text">
                  {`{
  "HomePage": {
    "title": "Welcome to our platform",
    "description": "Build amazing apps",
    "cta": "Get Started"
  },
  "Common": {
    "loading": "Loading...",
    "items": "{count, plural,
      =0 {No items}
      one {# item}
      other {# items}}"
  }
}`}
                </pre>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-primary">{t("outputLabel")}</Badge>
                <span className="text-sm text-muted-foreground font-mono">{t("outputFile")}</span>
              </div>
              <div className="code-block rounded-lg p-4 text-sm font-mono overflow-x-auto">
                <pre className="text-code-text">
                  {`{
  "HomePage": {
    "title": "Willkommen auf unserer Plattform",
    "description": "Erstelle großartige Apps",
    "cta": "Loslegen"
  },
  "Common": {
    "loading": "Laden...",
    "items": "{count, plural,
      =0 {Keine Artikel}
      one {# Artikel}
      other {# Artikel}}"
  }
}`}
                </pre>
              </div>
            </div>
          </div>

          {/* Output Structure */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <FolderArchive className="w-5 h-5 text-primary" />
              <span className="font-semibold">{t("outputStructure")}</span>
            </div>
            <div className="bg-secondary rounded-lg p-4 font-mono text-sm">
              <div className="space-y-1 text-muted-foreground">
                <p>📦 translations/</p>
                <p className="ml-4">📄 de.json</p>
                <p className="ml-4">📄 fr.json</p>
                <p className="ml-4">📄 es.json</p>
                <p className="ml-4">📄 ja.json</p>
                <p className="ml-4 text-muted-foreground/50">... (48 more files)</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-3">{t("outputNote")}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NextjsExampleModal;
