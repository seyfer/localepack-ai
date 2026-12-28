export interface SuccessCaseSummary {
  slug: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

/**
 * Shared source of truth for the Success Cases — used by the /success-cases
 * list page and the compact Success Cases section shown on every landing page.
 * Add a new case here and create a matching app/[locale]/success-cases/<slug>/page.tsx.
 */
export const successCases: SuccessCaseSummary[] = [
  {
    slug: "astrologerai",
    title: "AstrologerAI: an AI astrology app localized into 52 languages",
    description:
      "How the AstrologerAI app translated its entire experience into 52 languages with LocalePack — 6.3M tokens for $58.73 — to reach a worldwide audience in their own language.",
    image: "/assets/success-cases/astrologerai.png",
    imageAlt: "AstrologerAI AI astrology app localized into 52 languages",
  },
  {
    slug: "devtoys-pro",
    title: "DevToys.pro: 400% international traffic growth across 52 languages",
    description:
      "How the DevToys.pro web app translated its entire UI into 52 languages with LocalePack — 5.8M tokens for $58.44 — and quadrupled its international organic traffic.",
    image: "/assets/success-cases/devtoys-pro.png",
    imageAlt: "DevToys.pro developer tools web app localized into 52 languages",
  },
  {
    slug: "devtoys-new-tab",
    title: "DevToys New Tab: a Chrome extension localized UI + store listing in 52 languages",
    description:
      "How the DevToys New Tab Chrome extension localized both its in-extension UI and its Chrome Web Store listing into 52 languages to reach a global audience.",
    image: "/assets/success-cases/devtoys-new-tab.png",
    imageAlt: "DevToys New Tab Chrome extension localized into 52 languages",
  },
  {
    slug: "localepack",
    title: "LocalePack localized itself into 52 languages — with LocalePack",
    description:
      "We used our own tool to translate the entire LocalePack site into 52 languages — 2.9M tokens for $27.37 — so developers worldwide find us in their own language.",
    image: "/assets/success-cases/localepack.png",
    imageAlt: "The LocalePack site localized into 52 languages with LocalePack",
  },
];
