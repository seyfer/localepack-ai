import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo/site-url";

export const dynamic = "force-static";

function getArticleSlugs(relDir: string): { slug: string; lastModified: Date }[] {
  const dir = join(process.cwd(), relDir);
  try {
    return readdirSync(dir)
      .filter(entry => {
        const entryPath = join(dir, entry);
        return (
          statSync(entryPath).isDirectory() && !entry.startsWith("_") && !entry.startsWith(".")
        );
      })
      .map(slug => ({
        slug,
        lastModified: statSync(join(dir, slug, "page.tsx")).mtime,
      }));
  } catch {
    return [];
  }
}

function getGuides(): { slug: string; lastModified: Date }[] {
  return getArticleSlugs("app/[locale]/guides");
}

function getSuccessCases(): { slug: string; lastModified: Date }[] {
  return getArticleSlugs("app/[locale]/success-cases");
}

type ChangeFrequency = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";

function entry(
  path: string,
  priority: number,
  changeFrequency: ChangeFrequency,
  lastModified?: Date,
): MetadataRoute.Sitemap[number] {
  return {
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
    ...(lastModified && { lastModified }),
  };
}

function localizedUrl(locale: string, path: string): string {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

interface PageDef {
  path: string;
  priority: number;
  changeFrequency: ChangeFrequency;
  lastModified?: Date;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const feb21 = new Date("2026-02-21");
  const mar06 = new Date("2026-03-06");

  const pages: PageDef[] = [
    { path: "/", priority: 1.0, changeFrequency: "weekly", lastModified: mar06 },
    { path: "/nextjs", priority: 0.9, changeFrequency: "monthly", lastModified: mar06 },
    { path: "/i18next", priority: 0.9, changeFrequency: "monthly", lastModified: mar06 },
    { path: "/react-i18next", priority: 0.9, changeFrequency: "monthly", lastModified: mar06 },
    { path: "/react-native", priority: 0.8, changeFrequency: "monthly", lastModified: mar06 },
    { path: "/vue", priority: 0.9, changeFrequency: "monthly", lastModified: mar06 },
    { path: "/store-listing", priority: 0.9, changeFrequency: "monthly", lastModified: mar06 },
    {
      path: "/messages-json-translator",
      priority: 0.9,
      changeFrequency: "monthly",
      lastModified: feb21,
    },
    {
      path: "/webextension-localization",
      priority: 0.9,
      changeFrequency: "monthly",
      lastModified: feb21,
    },
    { path: "/firefox", priority: 0.8, changeFrequency: "monthly", lastModified: feb21 },
    { path: "/edge", priority: 0.8, changeFrequency: "monthly", lastModified: feb21 },
    { path: "/safari", priority: 0.8, changeFrequency: "monthly", lastModified: feb21 },
    { path: "/opera", priority: 0.7, changeFrequency: "monthly", lastModified: feb21 },
    { path: "/support", priority: 0.6, changeFrequency: "monthly", lastModified: feb21 },
    { path: "/privacy", priority: 0.3, changeFrequency: "yearly", lastModified: feb21 },
    { path: "/terms", priority: 0.3, changeFrequency: "yearly", lastModified: feb21 },
  ];

  const localizedEntries = locales.flatMap(locale =>
    pages.map(p =>
      entry(localizedUrl(locale, p.path), p.priority, p.changeFrequency, p.lastModified),
    ),
  );

  const guideDefs: PageDef[] = [
    { path: "/guides", priority: 0.7, changeFrequency: "weekly", lastModified: mar06 },
    ...getGuides().map(({ slug, lastModified }) => ({
      path: `/guides/${slug}`,
      priority: 0.8,
      changeFrequency: "monthly" as const,
      lastModified,
    })),
  ];

  const localizedGuideEntries = locales.flatMap(locale =>
    guideDefs.map(p =>
      entry(localizedUrl(locale, p.path), p.priority, p.changeFrequency, p.lastModified),
    ),
  );

  const successCaseDefs: PageDef[] = [
    { path: "/success-cases", priority: 0.7, changeFrequency: "weekly", lastModified: mar06 },
    ...getSuccessCases().map(({ slug, lastModified }) => ({
      path: `/success-cases/${slug}`,
      priority: 0.8,
      changeFrequency: "monthly" as const,
      lastModified,
    })),
  ];

  const localizedSuccessCaseEntries = locales.flatMap(locale =>
    successCaseDefs.map(p =>
      entry(localizedUrl(locale, p.path), p.priority, p.changeFrequency, p.lastModified),
    ),
  );

  return [...localizedEntries, ...localizedGuideEntries, ...localizedSuccessCaseEntries];
}
