/**
 * Server error code constants returned by the BE.
 * These map to translation keys under "server.error.*" in messages/en.json.
 */
export const SERVER_ERROR_CODES = [
  "ORDER_NOT_FOUND",
  "FILE_REQUIRED",
  "FILE_NOT_UPLOADED",
  "FILE_UPLOAD_FAILED",
  "INVALID_LANGUAGES",
  "PRICE_MISMATCH",
  "ZIP_NOT_READY",
  "ORDER_RETRY_AFTER_DOWNLOAD",
  "ORDER_ALREADY_PAID",
  "ORDER_ALREADY_REFUNDED",
  "NO_PAYMENT_RECORD",
  "INVALID_ORDER_STATUS",
  "STRIPE_SESSION_NOT_FOUND",
  "RECAPTCHA_REQUIRED",
  "RECAPTCHA_FAILED",
  "TOKEN_NOT_AUTHORIZED",
  "INVALID_TOKEN",
  "ADMIN_KEY_NOT_CONFIGURED",
  "INVALID_ADMIN_KEY",
  "MISSING_STRIPE_SIGNATURE",
  "MISSING_RAW_BODY",
  "WEBHOOK_PROCESSING_FAILED",
] as const;

export type ServerErrorCode = (typeof SERVER_ERROR_CODES)[number];

/**
 * Check whether a string looks like a server error code (UPPER_SNAKE_CASE).
 */
export function isServerErrorCode(message: string): boolean {
  return /^[A-Z][A-Z0-9_]+$/.test(message);
}

/**
 * Translate a server error message using next-intl.
 *
 * If the message is a known server error code (UPPER_SNAKE_CASE),
 * it returns the translated string from `server.error.<CODE>`.
 * Otherwise, it returns the original message as-is (for unexpected errors).
 *
 * @param t - The `useTranslations("server")` function from next-intl
 * @param message - The error message from the API (may be a code or plain text)
 * @param fallback - Optional fallback if the code is not found
 */
export function translateServerError(
  t: (key: string) => string,
  message: string,
  fallback?: string,
): string {
  if (!message) {
    return fallback || t("error.UNKNOWN");
  }

  if (isServerErrorCode(message)) {
    try {
      return t(`error.${message}`);
    } catch {
      // If the key doesn't exist in translations, return the fallback or code
      return fallback || message;
    }
  }

  // Not a code — return as-is (legacy or unexpected error)
  return message;
}
