import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { parse } from "@formatjs/icu-messageformat-parser";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MESSAGES_PATH = join(__dirname, "..", "messages", "en.json");

const ALLOWED_VARIABLES = new Set([
  "count",
  "year",
  "browserName",
  "extensionTermSingular",
  "selected",
  "total",
  "fileName",
  "tokenCount",
  "price",
  "locale",
  "completed",
  "storeName",
]);

function extractVariables(ast) {
  const vars = new Set();
  for (const node of ast) {
    if (node.type === 1) {
      vars.add(node.value);
    }
    if (node.type === 5 || node.type === 6) {
      vars.add(node.value);
      for (const option of Object.values(node.options || {})) {
        for (const v of extractVariables(option.value)) {
          vars.add(v);
        }
      }
    }
  }
  return vars;
}

function walkStrings(obj, path = "") {
  const entries = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullPath = path ? `${path}.${key}` : key;
    if (typeof value === "string") {
      entries.push({ path: fullPath, value });
    } else if (typeof value === "object" && value !== null) {
      entries.push(...walkStrings(value, fullPath));
    }
  }
  return entries;
}

const messages = JSON.parse(readFileSync(MESSAGES_PATH, "utf-8"));
const strings = walkStrings(messages);
const errors = [];

for (const { path, value } of strings) {
  let ast;
  try {
    ast = parse(value);
  } catch (e) {
    errors.push({
      path,
      message: `Parse error: ${e.message}`,
      value,
    });
    continue;
  }

  const vars = extractVariables(ast);
  const unknown = [...vars].filter((v) => !ALLOWED_VARIABLES.has(v));
  if (unknown.length > 0) {
    errors.push({
      path,
      message: `Unknown variable(s): ${unknown.map((v) => `{${v}}`).join(", ")}`,
      value,
    });
  }
}

if (errors.length > 0) {
  console.error(`\ni18n validation failed — ${errors.length} issue(s):\n`);
  for (const { path, message, value } of errors) {
    console.error(`  ${path}`);
    console.error(`    ${message}`);
    const preview =
      value.length > 100 ? `${value.substring(0, 100)  }…` : value;
    console.error(`    → "${preview}"\n`);
  }
  console.error(
    "Hint: escape literal braces with single quotes, e.g. locales/''{lang}''/\n",
  );
  process.exit(1);
}

console.log(
  `i18n validation passed — ${strings.length} strings checked, all clean.`,
);
