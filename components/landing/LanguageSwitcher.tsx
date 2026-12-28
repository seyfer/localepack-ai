"use client";

import { useEffect, useId, useState, useTransition } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePathname, useRouter } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { Icon } from "@iconify/react";
import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

type TriggerSize = "sm" | "md" | "lg" | "xl";

type LanguageSwitcherProps = {
  variant?: "compact" | "full";
  size?: TriggerSize;
  triggerClassName?: string;
  contentClassName?: string;
};

const LANGUAGE_LABELS: Record<Locale, { name: string; nativeName: string }> = {
  en: { name: "English", nativeName: "English" },
  am: { name: "Amharic", nativeName: "አማርኛ" },
  ar: { name: "Arabic", nativeName: "العربية" },
  bg: { name: "Bulgarian", nativeName: "Български" },
  bn: { name: "Bengali", nativeName: "বাংলা" },
  ca: { name: "Catalan", nativeName: "Català" },
  cs: { name: "Czech", nativeName: "Čeština" },
  da: { name: "Danish", nativeName: "Dansk" },
  de: { name: "German", nativeName: "Deutsch" },
  el: { name: "Greek", nativeName: "Ελληνικά" },
  es: { name: "Spanish", nativeName: "Español" },
  "es-419": { name: "Spanish (Latin America)", nativeName: "Español (Latinoamérica)" },
  et: { name: "Estonian", nativeName: "Eesti" },
  fa: { name: "Persian", nativeName: "فارسی" },
  fi: { name: "Finnish", nativeName: "Suomi" },
  fil: { name: "Filipino", nativeName: "Filipino" },
  fr: { name: "French", nativeName: "Français" },
  gu: { name: "Gujarati", nativeName: "ગુજરાતી" },
  he: { name: "Hebrew", nativeName: "עברית" },
  hi: { name: "Hindi", nativeName: "हिन्दी" },
  hr: { name: "Croatian", nativeName: "Hrvatski" },
  hu: { name: "Hungarian", nativeName: "Magyar" },
  id: { name: "Indonesian", nativeName: "Bahasa Indonesia" },
  it: { name: "Italian", nativeName: "Italiano" },
  ja: { name: "Japanese", nativeName: "日本語" },
  kn: { name: "Kannada", nativeName: "ಕನ್ನಡ" },
  ko: { name: "Korean", nativeName: "한국어" },
  lt: { name: "Lithuanian", nativeName: "Lietuvių" },
  lv: { name: "Latvian", nativeName: "Latviešu" },
  ml: { name: "Malayalam", nativeName: "മലയാളം" },
  mr: { name: "Marathi", nativeName: "मराठी" },
  ms: { name: "Malay", nativeName: "Bahasa Melayu" },
  nl: { name: "Dutch", nativeName: "Nederlands" },
  no: { name: "Norwegian", nativeName: "Norsk" },
  pl: { name: "Polish", nativeName: "Polski" },
  "pt-BR": { name: "Portuguese (Brazil)", nativeName: "Português (Brasil)" },
  "pt-PT": { name: "Portuguese (Portugal)", nativeName: "Português (Portugal)" },
  ro: { name: "Romanian", nativeName: "Română" },
  ru: { name: "Russian", nativeName: "Русский" },
  sk: { name: "Slovak", nativeName: "Slovenčina" },
  sl: { name: "Slovenian", nativeName: "Slovenščina" },
  sr: { name: "Serbian", nativeName: "Српски" },
  sv: { name: "Swedish", nativeName: "Svenska" },
  sw: { name: "Swahili", nativeName: "Kiswahili" },
  ta: { name: "Tamil", nativeName: "தமிழ்" },
  te: { name: "Telugu", nativeName: "తెలుగు" },
  th: { name: "Thai", nativeName: "ไทย" },
  tr: { name: "Turkish", nativeName: "Türkçe" },
  uk: { name: "Ukrainian", nativeName: "Українська" },
  vi: { name: "Vietnamese", nativeName: "Tiếng Việt" },
  "zh-CN": { name: "Chinese (Simplified)", nativeName: "简体中文" },
  "zh-TW": { name: "Chinese (Traditional)", nativeName: "繁體中文" },
};

const LOCALE_TO_FLAG_COUNTRY: Record<Locale, string> = {
  en: "gb",
  am: "et",
  ar: "sa",
  bg: "bg",
  bn: "bd",
  ca: "es",
  cs: "cz",
  da: "dk",
  de: "de",
  el: "gr",
  es: "es",
  "es-419": "mx",
  et: "ee",
  fa: "ir",
  fi: "fi",
  fil: "ph",
  fr: "fr",
  gu: "in",
  he: "il",
  hi: "in",
  hr: "hr",
  hu: "hu",
  id: "id",
  it: "it",
  ja: "jp",
  kn: "in",
  ko: "kr",
  lt: "lt",
  lv: "lv",
  ml: "in",
  mr: "in",
  ms: "my",
  nl: "nl",
  no: "no",
  pl: "pl",
  "pt-BR": "br",
  "pt-PT": "pt",
  ro: "ro",
  ru: "ru",
  sk: "sk",
  sl: "si",
  sr: "rs",
  sv: "se",
  sw: "ke",
  ta: "in",
  te: "in",
  th: "th",
  tr: "tr",
  uk: "ua",
  vi: "vn",
  "zh-CN": "cn",
  "zh-TW": "tw",
};

const SUPPORTED_LANGUAGES = locales.map(code => ({
  code,
  ...LANGUAGE_LABELS[code],
}));

function getFlagIcon(locale: Locale) {
  return `circle-flags:${LOCALE_TO_FLAG_COUNTRY[locale]}`;
}

const TRIGGER_SIZE_CLASSES: Record<TriggerSize, string> = {
  sm: "h-8 text-xs",
  md: "h-9 text-sm",
  lg: "h-10 text-sm",
  xl: "h-9 text-sm",
};

export function LanguageSwitcher({
  variant = "compact",
  size = "sm",
  triggerClassName,
  contentClassName,
}: LanguageSwitcherProps) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("common");
  const [isPending, startTransition] = useTransition();
  const [selectedLocale, setSelectedLocale] = useState(locale);
  const [open, setOpen] = useState(false);
  const listId = useId();

  useEffect(() => {
    setSelectedLocale(locale);
  }, [locale]);

  const currentLanguage =
    SUPPORTED_LANGUAGES.find(lang => lang.code === selectedLocale) || SUPPORTED_LANGUAGES[0];

  const handleLanguageChange = (newLocale: string) => {
    const nextLocale = locales.includes(newLocale as Locale) ? (newLocale as Locale) : locale;
    setSelectedLocale(nextLocale);
    setOpen(false);

    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild disabled={isPending}>
        <button
          type="button"
          role="combobox"
          aria-controls={listId}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={t("selectLanguage")}
          className={cn(
            "inline-flex items-center rounded-md border border-input bg-secondary transition-colors",
            "hover:bg-accent hover:text-accent-foreground",
            "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
            "disabled:pointer-events-none disabled:opacity-50",
            variant === "compact" ? "w-11 justify-center px-1" : "w-48 justify-between gap-2 px-3",
            TRIGGER_SIZE_CLASSES[size],
            triggerClassName,
          )}
        >
          {variant === "compact" ? (
            <Icon
              icon={getFlagIcon(currentLanguage.code)}
              width={16}
              height={16}
              className="inline-block shrink-0"
              inline
            />
          ) : (
            <>
              <span className="flex min-w-0 items-center gap-2">
                <Icon
                  icon={getFlagIcon(currentLanguage.code)}
                  width={16}
                  height={16}
                  className="inline-block shrink-0 rounded-[2px]"
                  inline
                />
                <span className="truncate text-sm">
                  {currentLanguage.nativeName}
                  {currentLanguage.name !== currentLanguage.nativeName &&
                    ` (${currentLanguage.name})`}
                </span>
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 text-muted-foreground"
                aria-hidden="true"
              >
                <path d="m7 15 5 5 5-5" />
                <path d="m7 9 5-5 5 5" />
              </svg>
            </>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        id={listId}
        className={cn("w-64 p-0", contentClassName)}
        align={variant === "compact" ? "end" : "start"}
      >
        <Command>
          <CommandInput placeholder={t("searchLanguages")} className="h-9" />
          <CommandList>
            <CommandEmpty>{t("noLanguageFound")}</CommandEmpty>
            <CommandGroup>
              {SUPPORTED_LANGUAGES.map(lang => (
                <CommandItem
                  key={lang.code}
                  value={`${lang.nativeName} ${lang.name} ${lang.code}`}
                  onSelect={() => handleLanguageChange(lang.code)}
                  className="gap-2.5"
                >
                  <Icon
                    icon={getFlagIcon(lang.code)}
                    width={16}
                    height={16}
                    className="inline-block shrink-0 rounded-[2px]"
                    inline
                  />
                  <span className="flex-1 truncate text-sm">
                    {lang.nativeName}
                    {lang.name !== lang.nativeName && ` (${lang.name})`}
                  </span>
                  <Check
                    className={cn(
                      "size-3.5 shrink-0",
                      selectedLocale === lang.code ? "opacity-100" : "opacity-0",
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
