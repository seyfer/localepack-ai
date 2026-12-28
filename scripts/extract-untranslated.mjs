#!/usr/bin/env node
/**
 * Extract message keys that exist in messages/en.json but are missing from one or
 * more locale files, and write them to messages/_untranslated.en.json.
 *
 * Those keys currently render English in every locale because i18n/request.ts
 * deep-merges the locale file over en.json. Feeding just the delta to a
 * translation run is far cheaper than re-translating the whole catalogue, and it
 * leaves existing translations untouched.
 *
 * Usage:
 *   node scripts/extract-untranslated.mjs          # write the delta file
 *   node scripts/extract-untranslated.mjs --check  # exit 1 if anything is untranslated
 *
 * The output file is a normal next-intl JSON catalogue, so it can be uploaded to
 * LocalePack as-is; merge each returned locale back over messages/<locale>.json.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MESSAGES_DIR = join(__dirname, "..", "messages");
const OUT_FILE = join(MESSAGES_DIR, "_untranslated.en.json");

const read = file => JSON.parse(readFileSync(join(MESSAGES_DIR, file), "utf8"));

/**
 * Keys present in `base` but absent — or structurally unusable — in `other`,
 * preserving nesting.
 *
 * Arrays are compared by length as well as presence. `i18n/request.ts` replaces
 * arrays wholesale rather than merging them, so a locale shipping a shorter or
 * empty array silently truncates the rendered content (e.g. an emptied
 * `platformNotes.items` makes that whole section disappear) with no error
 * anywhere. Treating a length mismatch as "missing" is what makes `--check`
 * meaningful for array-shaped content.
 */
function delta(base, other) {
  const out = {};
  for (const [key, value] of Object.entries(base)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    const counterpart = other?.[key];

    if (Array.isArray(value)) {
      if (!Array.isArray(counterpart) || counterpart.length !== value.length) {
        out[key] = value;
      }
      continue;
    }

    if (value !== null && typeof value === "object") {
      const nested = delta(
        value,
        counterpart !== null && typeof counterpart === "object" && !Array.isArray(counterpart)
          ? counterpart
          : {},
      );
      if (Object.keys(nested).length > 0) out[key] = nested;
      continue;
    }

    if (counterpart === undefined) out[key] = value;
  }
  return out;
}

function mergeInto(target, source) {
  for (const [key, value] of Object.entries(source)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      target[key] ??= {};
      mergeInto(target[key], value);
    } else {
      target[key] = value;
    }
  }
}

function countStrings(node) {
  if (typeof node === "string")
    return { strings: 1, words: node.split(/\s+/).filter(Boolean).length };
  if (node === null || typeof node !== "object") return { strings: 0, words: 0 };
  return Object.values(node).reduce(
    (acc, value) => {
      const next = countStrings(value);
      return { strings: acc.strings + next.strings, words: acc.words + next.words };
    },
    { strings: 0, words: 0 },
  );
}

const en = read("en.json");
const localeFiles = readdirSync(MESSAGES_DIR).filter(
  file => file.endsWith(".json") && file !== "en.json" && !file.startsWith("_"),
);

const union = {};
const perLocale = [];
for (const file of localeFiles) {
  const missing = delta(en, read(file));
  const { strings } = countStrings(missing);
  if (strings > 0) perLocale.push({ locale: file.replace(/\.json$/, ""), strings });
  mergeInto(union, missing);
}

const { strings, words } = countStrings(union);

if (strings === 0) {
  console.log(`All ${localeFiles.length} locale files are complete — nothing to extract.`);
  process.exit(0);
}

const behind = perLocale.length;
console.log(
  `${strings} untranslated strings (${words} English words) across ${behind}/${localeFiles.length} locales.`,
);
console.log(`Namespaces: ${Object.keys(union).join(", ")}`);

if (process.argv.includes("--check")) {
  console.error(`\n--check: ${strings} strings are untranslated.`);
  process.exit(1);
}

writeFileSync(OUT_FILE, `${JSON.stringify(union, null, 2)}\n`);
console.log(`\nWrote ${OUT_FILE}`);
console.log("Translate it, then merge each result over the matching messages/<locale>.json.");
