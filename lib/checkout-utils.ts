import { SUPPORTED_LANGUAGES } from "@/lib/languages";

export interface PricingData {
  tokenCount: number;
  pricePerLanguage: number;
  baseFee: number;
}

export interface PriceCalculation {
  total: number;
  languageCount: number;
  pricePerLanguage: number;
  baseFee: number;
  priorityFee: number;
  icuFee: number;
}

const MIN_PRICE = 9.99;
const PRIORITY_FEE = 5.0;
const ICU_COMPLEXITY_FEE = 5.0;

export const getDefaultTargetLanguages = (
  sourceLanguage: string,
  urlLangs?: string | null,
): string[] => {
  if (urlLangs) {
    const langs = urlLangs.split(",").filter(l => l.trim());
    if (langs.length > 0) {
      return langs.filter(l => l !== sourceLanguage);
    }
  }
  return SUPPORTED_LANGUAGES.map(l => l.code).filter(code => code !== sourceLanguage);
};

export const calculatePrice = (
  pricingData: PricingData | null,
  targetLanguages: string[],
  hasPriority: boolean,
  hasICU: boolean = false,
): PriceCalculation | null => {
  if (!pricingData || targetLanguages.length === 0) {
    return null;
  }

  const { baseFee, pricePerLanguage } = pricingData;
  const languageCount = targetLanguages.length;
  const priorityFee = hasPriority ? PRIORITY_FEE : 0;
  const icuFee = hasICU ? ICU_COMPLEXITY_FEE : 0;
  let baseTotal = baseFee + pricePerLanguage * languageCount;

  baseTotal = Math.max(MIN_PRICE, baseTotal);
  const total = baseTotal + priorityFee + icuFee;

  return {
    total,
    languageCount,
    pricePerLanguage,
    baseFee,
    priorityFee,
    icuFee,
  };
};
