import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

// Guards static rendering. `getLocale()` reads request headers, and one call in
// a shared layout or helper opts every route into dynamic rendering (0% CDN
// cache, every hit runs a function). Server pages must read the locale from
// route params and call `setRequestLocale` before using next-intl server APIs.

const appDir = join(__dirname, "../../app");

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return listFiles(path);
    return /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

// Drops comments and template literals, so code samples in guide pages don't count.
function stripNonCode(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/`(?:\\[\s\S]|[^`\\])*`/g, "``");
}

const sourceFiles = listFiles(appDir);
const serverLocalePages = sourceFiles.filter(
  file =>
    file.includes("[locale]") &&
    file.endsWith("page.tsx") &&
    !readFileSync(file, "utf8").trimStart().startsWith('"use client"'),
);

describe("static rendering guardrails", () => {
  it("never calls getLocale() under app/", () => {
    const offenders = sourceFiles
      .filter(file => /\bgetLocale\(/.test(stripNonCode(readFileSync(file, "utf8"))))
      .map(file => relative(appDir, file));
    expect(offenders).toEqual([]);
  });

  it("calls setRequestLocale in every server [locale] page", () => {
    const offenders = serverLocalePages
      .filter(file => !stripNonCode(readFileSync(file, "utf8")).includes("setRequestLocale("))
      .map(file => relative(appDir, file));
    expect(serverLocalePages.length).toBeGreaterThan(0);
    expect(offenders).toEqual([]);
  });
});
