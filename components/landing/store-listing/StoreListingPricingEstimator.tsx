"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { ArrowRight, Search, Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import { v4 as uuidv4 } from "uuid";

const allLanguages = [
  { code: "ar", name: "Arabic" },
  { code: "am", name: "Amharic" },
  { code: "bg", name: "Bulgarian" },
  { code: "bn", name: "Bengali" },
  { code: "ca", name: "Catalan" },
  { code: "cs", name: "Czech" },
  { code: "da", name: "Danish" },
  { code: "de", name: "German" },
  { code: "el", name: "Greek" },
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "es_419", name: "Spanish (Latin America)" },
  { code: "et", name: "Estonian" },
  { code: "fa", name: "Persian" },
  { code: "fi", name: "Finnish" },
  { code: "fil", name: "Filipino" },
  { code: "fr", name: "French" },
  { code: "gu", name: "Gujarati" },
  { code: "he", name: "Hebrew" },
  { code: "hi", name: "Hindi" },
  { code: "hr", name: "Croatian" },
  { code: "hu", name: "Hungarian" },
  { code: "id", name: "Indonesian" },
  { code: "it", name: "Italian" },
  { code: "ja", name: "Japanese" },
  { code: "kn", name: "Kannada" },
  { code: "ko", name: "Korean" },
  { code: "lt", name: "Lithuanian" },
  { code: "lv", name: "Latvian" },
  { code: "ml", name: "Malayalam" },
  { code: "mr", name: "Marathi" },
  { code: "ms", name: "Malay" },
  { code: "nl", name: "Dutch" },
  { code: "no", name: "Norwegian" },
  { code: "pl", name: "Polish" },
  { code: "pt_BR", name: "Portuguese (Brazil)" },
  { code: "pt_PT", name: "Portuguese (Portugal)" },
  { code: "ro", name: "Romanian" },
  { code: "ru", name: "Russian" },
  { code: "sk", name: "Slovak" },
  { code: "sl", name: "Slovenian" },
  { code: "sr", name: "Serbian" },
  { code: "sv", name: "Swedish" },
  { code: "sw", name: "Swahili" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "th", name: "Thai" },
  { code: "tr", name: "Turkish" },
  { code: "uk", name: "Ukrainian" },
  { code: "vi", name: "Vietnamese" },
  { code: "zh_CN", name: "Chinese (Simplified)" },
  { code: "zh_TW", name: "Chinese (Traditional)" },
];

const StoreListingPricingEstimator = () => {
  const t = useTranslations("storeListingEstimator");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(["de", "fr", "es"]);
  const [extensionName, setExtensionName] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [storeDesc, setStoreDesc] = useState("");

  const filteredLanguages = allLanguages.filter(
    lang =>
      lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lang.code.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const toggleLanguage = (code: string) => {
    setSelectedLanguages(prev =>
      prev.includes(code) ? prev.filter(l => l !== code) : [...prev, code],
    );
  };

  const selectAll = () => setSelectedLanguages(allLanguages.map(l => l.code));
  const clearAll = () => setSelectedLanguages([]);

  const handleContinueToCheckout = () => {
    const uuid = uuidv4();
    const langsParam = selectedLanguages.join(",");
    router.push(`/checkout/browser/${uuid}?langs=${langsParam}&tab=store-listing`);
  };

  return (
    <section id="pricing" className="py-20 lg:py-32">
      <div className="section-container">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4">
            <Zap className="w-3 h-3 mr-1" />
            {t("badge")}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">{t("title")}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t("description")}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Input Fields */}
          <Card className="lg:col-span-1">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">{t("enterListingTitle")}</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    {t("extensionNameLabel")} ({extensionName.length}/75)
                  </label>
                  <Input
                    placeholder={t("extensionNamePlaceholder")}
                    value={extensionName}
                    onChange={e => setExtensionName(e.target.value.slice(0, 75))}
                    maxLength={75}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    {t("shortDescLabel")} ({shortDesc.length}/132)
                  </label>
                  <Input
                    placeholder={t("shortDescPlaceholder")}
                    value={shortDesc}
                    onChange={e => setShortDesc(e.target.value.slice(0, 132))}
                    maxLength={132}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">
                    {t("storeDescLabel")} ({storeDesc.length}/16000)
                  </label>
                  <Textarea
                    placeholder={t("storeDescPlaceholder")}
                    value={storeDesc}
                    onChange={e => setStoreDesc(e.target.value.slice(0, 16000))}
                    maxLength={16000}
                    rows={4}
                    className="resize-none"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3">{t("fieldsNote")}</p>
            </CardContent>
          </Card>

          {/* Language Selection */}
          <Card className="lg:col-span-1">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">{t("selectLanguagesTitle")}</h3>
                <div className="flex gap-2">
                  <button onClick={selectAll} className="text-xs text-primary hover:underline">
                    {tCommon("all")}
                  </button>
                  <span className="text-muted-foreground">|</span>
                  <button
                    onClick={clearAll}
                    className="text-xs text-muted-foreground hover:underline"
                  >
                    {tCommon("clear")}
                  </button>
                </div>
              </div>

              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder={tCommon("searchLanguages")}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <div className="h-48 overflow-y-auto space-y-1 pr-2">
                {filteredLanguages.map(lang => (
                  <label
                    key={lang.code}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary cursor-pointer transition-colors"
                  >
                    <Checkbox
                      checked={selectedLanguages.includes(lang.code)}
                      onCheckedChange={() => toggleLanguage(lang.code)}
                    />
                    <span className="text-sm flex-1">{lang.name}</span>
                    <span className="text-xs text-muted-foreground font-mono">{lang.code}</span>
                  </label>
                ))}
              </div>

              <p className="text-xs text-muted-foreground mt-4">
                {t("selectedCount", {
                  selected: selectedLanguages.length,
                  total: allLanguages.length,
                })}
              </p>
            </CardContent>
          </Card>

          {/* Price Summary */}
          <Card className="lg:col-span-1 border-primary/20">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-6">{t("estimateTitle")}</h3>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("languagesSelected")}</span>
                  <span className="font-mono">{selectedLanguages.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("fields")}</span>
                  <span className="font-mono">{t("fieldsValue")}</span>
                </div>
                <p className="text-xs text-muted-foreground">{t("finalPriceNote")}</p>
              </div>

              <Button
                className="w-full font-semibold"
                size="lg"
                disabled={selectedLanguages.length === 0}
                onClick={handleContinueToCheckout}
              >
                {tCommon("continueToCheckout")}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-4">
                {t("oneTimePaymentNote")}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default StoreListingPricingEstimator;
