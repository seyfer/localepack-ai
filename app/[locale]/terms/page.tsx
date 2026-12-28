import Link from "next/link";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import { generateLocaleStaticParams } from "@/i18n/routing";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { getTranslations, setRequestLocale } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "terms" });
  const { alternates, openGraphHref } = buildLocaleSeo(locale, "/terms");
  return {
    title: t("title"),
    description:
      "LocalePack terms of service: acceptable use, pricing (from $9.99), refund policy, and data handling. One-time payments, no subscriptions. Translations delivered via ZIP download.",
    alternates,
    openGraph: {
      ...openGraphHref,
    },
  };
}

export const generateStaticParams = generateLocaleStaticParams;

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-20 lg:py-32">
        <div className="section-container">
          <div className="prose prose-gray dark:prose-invert mx-auto max-w-3xl">
            <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">Terms of Service</h1>
            <p className="mb-6 text-muted-foreground">Last updated: March 6, 2026</p>

            {/* ── 1. Service Description ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">1. Service Description</h2>
              <p className="text-muted-foreground">
                LocalePack provides AI-powered translation services for browser extension
                localization files (messages.json / _locales format) and web application i18n JSON
                files (next-intl, react-i18next, i18next, and similar formats). We translate your
                content into multiple languages using advanced AI language models and deliver the
                results as a downloadable ZIP archive.
              </p>
            </section>

            {/* ── 2. Acceptable Use ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">2. Acceptable Use</h2>
              <p className="mb-4 text-muted-foreground">You agree not to use LocalePack to:</p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>Upload content that is illegal, harmful, or violates third-party rights.</li>
                <li>Attempt to reverse-engineer or circumvent our security measures.</li>
                <li>Use automated systems to abuse the service or bypass rate limits.</li>
                <li>Resell or redistribute translations without proper licensing.</li>
              </ul>
            </section>

            {/* ── 3. Pricing and Payments ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">3. Pricing and Payments</h2>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  Pricing is calculated based on file size (token count) and number of target
                  languages.
                </li>
                <li>A minimum fee of $9.99 applies to all orders.</li>
                <li>Optional Priority Processing (+$5) provides faster delivery within 1 hour.</li>
                <li>All payments are processed securely through Stripe.</li>
                <li>
                  Prices are displayed in full before payment and are final once confirmed. Prices
                  are shown in USD and do not include applicable local taxes (e.g. VAT), which may
                  be added at checkout depending on your jurisdiction.
                </li>
              </ul>
            </section>

            {/* ── 4. EU Right of Withdrawal ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">
                4. EU / EEA Consumers — Right of Withdrawal
              </h2>
              <p className="mb-4 text-muted-foreground">
                Under the EU Consumer Rights Directive, EEA consumers generally have a 14-day right
                of withdrawal from distance contracts. However, in accordance with Article 16(m) of
                Directive 2011/83/EU, the right of withdrawal <strong>does not apply</strong> to
                contracts for the supply of digital content not supplied on a tangible medium where
                performance has begun with your prior express consent and acknowledgment that you
                thereby lose your right of withdrawal.
              </p>
              <p className="text-muted-foreground">
                By submitting a translation order and proceeding to payment, you expressly consent
                to the immediate performance of the digital content delivery and acknowledge that
                you lose your right of withdrawal once the translation processing has begun. This
                does not affect your rights under our Refund Policy (Section 5) or your statutory
                rights relating to faulty or non-conforming digital content.
              </p>
            </section>

            {/* ── 5. Refund Policy ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">5. Refund Policy</h2>
              <p className="mb-4 text-muted-foreground">We offer refunds in the following cases:</p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>Service failure:</strong> If we cannot deliver your translations due to a
                  technical error on our end.
                </li>
                <li>
                  <strong>Quality issues:</strong> If translations contain systematic errors (not
                  minor stylistic preferences).
                </li>
              </ul>
              <p className="mt-4 text-muted-foreground">
                Refund requests must be submitted within 7 days of order completion. Contact us at{" "}
                <a href="mailto:support@localepack.app" className="text-primary hover:underline">
                  support@localepack.app
                </a>{" "}
                with your order details.
              </p>
              <p className="mt-4 text-muted-foreground">
                EU/EEA consumers retain statutory rights for non-conforming digital content under
                Directive 2019/770, in addition to the above policy.
              </p>
            </section>

            {/* ── 6. Intellectual Property ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">6. Intellectual Property</h2>
              <p className="mb-4 text-muted-foreground">
                <strong>Your content:</strong> You retain all rights to your original content and
                the translations we produce for you.
              </p>
              <p className="text-muted-foreground">
                <strong>Our service:</strong> LocalePack&apos;s branding, website design, and
                underlying technology remain our intellectual property.
              </p>
            </section>

            {/* ── 7. Translation Quality ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">7. Translation Quality</h2>
              <p className="mb-4 text-muted-foreground">
                Our translations are generated using advanced AI language models and are designed
                for browser extension and web application i18n use cases. While we strive for high
                quality:
              </p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  Translations are provided &quot;as-is&quot; without guarantee of perfection.
                </li>
                <li>We recommend reviewing translations for critical applications.</li>
                <li>
                  Placeholders (e.g. <code>$PLACEHOLDER$</code>, <code>{"{{variable}}"}</code>) are
                  preserved exactly as provided.
                </li>
              </ul>
            </section>

            {/* ── 8. Data Handling ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">8. Data Handling</h2>
              <p className="text-muted-foreground">
                Your uploaded files and translations are stored for 7 days, after which they are
                permanently deleted. See our{" "}
                <Link href="/privacy" className="text-primary hover:underline">
                  Privacy Policy
                </Link>{" "}
                for full details on data handling, including your rights under GDPR and CCPA.
              </p>
            </section>

            {/* ── 9. Limitation of Liability ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">9. Limitation of Liability</h2>
              <p className="text-muted-foreground">
                LocalePack is provided &quot;as is&quot; without warranties of any kind. To the
                maximum extent permitted by applicable law, we are not liable for indirect,
                incidental, or consequential damages arising from your use of the service. Our
                maximum liability is limited to the amount you paid for the specific order in
                question. Nothing in these Terms limits liability for death, personal injury, or
                fraud caused by our negligence, or any other liability that cannot be excluded under
                applicable law.
              </p>
            </section>

            {/* ── 10. Governing Law and Dispute Resolution ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">
                10. Governing Law and Dispute Resolution
              </h2>
              <p className="mb-4 text-muted-foreground">
                These Terms are governed by and construed in accordance with applicable law. If you
                are a consumer located in the EU/EEA, the mandatory consumer protection laws of your
                country of residence apply regardless of any governing law clause.
              </p>
              <p className="text-muted-foreground">
                We encourage you to contact us first to resolve any dispute informally. EU consumers
                also have the right to use the EU Online Dispute Resolution platform at{" "}
                <a
                  href="https://ec.europa.eu/consumers/odr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  ec.europa.eu/consumers/odr
                </a>
                .
              </p>
            </section>

            {/* ── 11. Changes to Terms ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">11. Changes to Terms</h2>
              <p className="text-muted-foreground">
                We may update these Terms from time to time. Continued use of LocalePack after
                changes constitutes acceptance of the updated terms. We will update the &ldquo;Last
                updated&rdquo; date at the top of this page when changes are made.
              </p>
            </section>

            {/* ── 12. Contact ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">12. Contact</h2>
              <p className="text-muted-foreground">
                For questions about these Terms, visit our{" "}
                <Link href="/support" className="text-primary hover:underline">
                  Support page
                </Link>{" "}
                or email us at{" "}
                <a href="mailto:support@localepack.app" className="text-primary hover:underline">
                  support@localepack.app
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
