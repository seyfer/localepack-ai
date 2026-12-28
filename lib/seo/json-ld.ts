/**
 * Serialize a JSON-LD graph for injection into `<script type="application/ld+json">`.
 *
 * `JSON.stringify` does not escape `<`, so a value containing `</script>` would
 * close the script element early and let the remainder be parsed as HTML.
 * Structured-data values come from the message catalogue, which round-trips
 * through an external translation service (see `scripts/extract-untranslated.mjs`),
 * so they are not guaranteed to stay free of that sequence.
 *
 * `<` is valid JSON and parses back to `<`, so consumers such as Google's
 * structured-data parser see byte-identical content.
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
