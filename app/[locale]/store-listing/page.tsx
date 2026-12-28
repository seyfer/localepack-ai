import StoreListingLandingPage from "@/components/landing/store-listing/StoreListingLandingPage";
import { generateLocaleStaticParams } from "@/i18n/routing";
import { generatePageBreadcrumbList } from "@/lib/seo/breadcrumbs";
import { generateFaqSchema } from "@/lib/seo/faq";
import { serializeJsonLd } from "@/lib/seo/json-ld";
import { buildPageMetadata } from "@/lib/seo/page-metadata";
import { setRequestLocale } from "next-intl/server";

const PAGE_PATH = "/store-listing";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return buildPageMetadata({ locale, pageKey: "storeListing", path: PAGE_PATH });
}

const STORE_LISTING_FAQS = [
  {
    question: "What's the difference between this and the Chrome extension translation?",
    answer:
      "The Chrome extension module translates your in-extension messages.json file (UI strings). This module translates your Chrome Web Store listing — the name, short description, and full store description that users see on the store page. Both produce the same _locales/ ZIP format.",
  },
  {
    question: "What are the character limits?",
    answer:
      "Extension Name: max 75 characters, Short Description: max 132 characters, Store Description: max 16,000 characters. These limits are enforced per-language — we ensure every translation fits within CWS limits.",
  },
  {
    question: "How do I upload translations to Chrome Web Store?",
    answer:
      "Your ZIP includes an automation script (automate.js). Open the CWS Developer Dashboard → Store Listing tab, paste the script in DevTools console, select the _locales folder, and it fills in all languages automatically. Step-by-step guide included.",
  },
  {
    question: "What happens to storeDesc in manifest.json?",
    answer:
      "The storeDesc key is NOT used in manifest.json — it's only for the CWS Dashboard. Your manifest.json references appName and shortDesc via __MSG_appName__ and __MSG_shortDesc__ placeholders. The store description is uploaded separately through the CWS UI.",
  },
  {
    question: "How is pricing calculated?",
    answer:
      "Pricing is based on a $9.99 minimum fee plus a per-language cost that scales with your text's token count. Longer store descriptions = higher prices. You see the exact price before you pay.",
  },
  {
    question: "Are emoji and formatting preserved?",
    answer:
      "Yes. Our AI preserves emoji characters (🔥, ⭐, etc.), line breaks, bullet points, numbered lists, and brand names exactly as you wrote them. Only the translatable text is converted.",
  },
  {
    question: "What languages are supported?",
    answer:
      "We support all 52 Chrome Web Store locales: German, French, Spanish, Japanese, Korean, Chinese (Simplified & Traditional), Arabic, Hindi, Russian, and many more. Each locale uses the correct CWS locale code.",
  },
  {
    question: "Can I also translate my in-extension strings?",
    answer:
      "Yes! Use our Chrome extension module to translate your messages.json file for in-extension UI strings. Both modules produce the same _locales/ ZIP format, so you can combine the outputs.",
  },
];

export const generateStaticParams = generateLocaleStaticParams;

export default async function StoreListingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const breadcrumbList = generatePageBreadcrumbList(
    "Chrome Web Store Listing Translator",
    "/store-listing",
  );
  const faqSchema = generateFaqSchema(STORE_LISTING_FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbList) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
      <StoreListingLandingPage />
    </>
  );
}
