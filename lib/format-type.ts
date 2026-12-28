/**
 * Mirrors the backend FormatType enum (api-localepack-ai/src/orders/domain/format-type.enum.ts).
 * Keep in sync when new format types are added.
 */
export enum FormatType {
  CHROME = "chrome",
  STORE_LISTING = "store_listing",
  NEXT_INTL = "next-intl",
  REACT_I18NEXT = "react-i18next",
  I18NEXT = "i18next",
  SIMPLE_JSON = "simple-json",
  VUE_I18N = "vue-i18n",
}

export type OutputStructureType = "single-file" | "locale-folders" | "namespace-files";

export interface FormatUIConfig {
  usesMessageShape: boolean;
  defaultOutputStructure: OutputStructureType;
}

export const FORMAT_UI_CONFIG: Record<FormatType, FormatUIConfig> = {
  [FormatType.CHROME]: {
    usesMessageShape: true,
    defaultOutputStructure: "locale-folders",
  },
  [FormatType.STORE_LISTING]: {
    usesMessageShape: true,
    defaultOutputStructure: "locale-folders",
  },
  [FormatType.NEXT_INTL]: {
    usesMessageShape: false,
    defaultOutputStructure: "single-file",
  },
  [FormatType.REACT_I18NEXT]: {
    usesMessageShape: false,
    defaultOutputStructure: "single-file",
  },
  [FormatType.I18NEXT]: {
    usesMessageShape: false,
    defaultOutputStructure: "single-file",
  },
  [FormatType.SIMPLE_JSON]: {
    usesMessageShape: false,
    defaultOutputStructure: "single-file",
  },
  [FormatType.VUE_I18N]: {
    usesMessageShape: false,
    defaultOutputStructure: "single-file",
  },
};

/**
 * Resolve the UI config for a given format type.
 * Falls back to CHROME config for unknown/null values.
 */
export function getFormatUIConfig(
  formatType: FormatType | string | null | undefined,
): FormatUIConfig {
  if (formatType && formatType in FORMAT_UI_CONFIG) {
    return FORMAT_UI_CONFIG[formatType as FormatType];
  }
  return FORMAT_UI_CONFIG[FormatType.CHROME];
}

/**
 * @deprecated Use getFormatUIConfig(formatType).usesMessageShape instead.
 * Kept as a convenience wrapper during migration.
 */
export function isChromeLikeFormat(formatType: FormatType | string | null | undefined): boolean {
  return getFormatUIConfig(formatType).usesMessageShape;
}
