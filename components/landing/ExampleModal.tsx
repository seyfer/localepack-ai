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

interface ExampleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ExampleModal = ({ open, onOpenChange }: ExampleModalProps) => {
  const t = useTranslations("exampleModal");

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
                <Badge variant="secondary">{t("input")}</Badge>
                <span className="text-sm text-muted-foreground font-mono">{t("inputFile")}</span>
              </div>
              <div className="code-block rounded-lg p-4 text-sm font-mono overflow-x-auto">
                <pre className="text-[hsl(var(--code-text))]">
                  {`{
  "appName": {
    "message": "Tab Manager Pro",
    "description": "Extension name"
  },
  "welcomeMessage": {
    "message": "Welcome, $USER$!",
    "description": "Greeting shown on popup",
    "placeholders": {
      "user": {
        "content": "$1",
        "example": "John"
      }
    }
  },
  "saveButton": {
    "message": "Save settings",
    "description": "Button to save preferences"
  }
}`}
                </pre>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-primary">{t("output")}</Badge>
                <span className="text-sm text-muted-foreground font-mono">{t("outputFile")}</span>
              </div>
              <div className="code-block rounded-lg p-4 text-sm font-mono overflow-x-auto">
                <pre className="text-[hsl(var(--code-text))]">
                  {`{
  "appName": {
    "message": "Tab-Manager Pro",
    "description": "Extension name"
  },
  "welcomeMessage": {
    "message": "Willkommen, $USER$!",
    "description": "Greeting shown on popup",
    "placeholders": {
      "user": {
        "content": "$1",
        "example": "John"
      }
    }
  },
  "saveButton": {
    "message": "Einstellungen speichern",
    "description": "Button to save preferences"
  }
}`}
                </pre>
              </div>
            </div>
          </div>

          {/* ZIP Structure */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <FolderArchive className="w-5 h-5 text-primary" />
              <span className="font-semibold">{t("zipStructure")}</span>
            </div>
            <div className="bg-secondary rounded-lg p-4 font-mono text-sm">
              <div className="space-y-1 text-muted-foreground">
                <p>locales.zip</p>
                <p className="ml-4">_locales/</p>
                <p className="ml-8">de/</p>
                <p className="ml-12">messages.json</p>
                <p className="ml-8">fr/</p>
                <p className="ml-12">messages.json</p>
                <p className="ml-8">es/</p>
                <p className="ml-12">messages.json</p>
                <p className="ml-8 text-muted-foreground/50">{t("moreFolders", { count: 48 })}</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-3">{t("zipInstruction")}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExampleModal;
