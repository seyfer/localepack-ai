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

interface ReactI18nextExampleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ReactI18nextExampleModal = ({ open, onOpenChange }: ReactI18nextExampleModalProps) => {
  const t = useTranslations("reactI18next.exampleModal");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-8 mt-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary">{t("inputLabel")}</Badge>
                <span className="text-sm text-muted-foreground font-mono">{t("inputFile")}</span>
              </div>
              <div className="code-block rounded-lg p-4 text-sm font-mono overflow-x-auto">
                <pre className="text-code-text">
                  {`{
  "greeting": "Hello {{name}}",
  "signIn": "Sign in",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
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
  "greeting": "Hallo {{name}}",
  "signIn": "Anmelden",
  "items_one": "{{count}} Artikel",
  "items_other": "{{count}} Artikel"
}`}
                </pre>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-4">
              <FolderArchive className="w-5 h-5 text-primary" />
              <span className="font-semibold">{t("outputStructure")}</span>
            </div>
            <div className="bg-secondary rounded-lg p-4 font-mono text-sm">
              <div className="space-y-1 text-muted-foreground">
                <p>📦 locales/</p>
                <p className="ml-4">📁 de/</p>
                <p className="ml-8">📄 common.json</p>
                <p className="ml-8">📄 auth.json</p>
                <p className="ml-4">📁 fr/</p>
                <p className="ml-8">📄 common.json</p>
                <p className="ml-8">📄 auth.json</p>
                <p className="ml-4">📁 es/</p>
                <p className="ml-8">📄 common.json</p>
                <p className="ml-8 text-muted-foreground/50">... (49 more locale folders)</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-3">{t("outputNote")}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReactI18nextExampleModal;
