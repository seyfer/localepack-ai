import Link from "next/link";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import { generateLocaleStaticParams } from "@/i18n/routing";
import { buildLocaleSeo } from "@/lib/seo/locale-alternates";
import { getTranslations, setRequestLocale } from "next-intl/server";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  const { alternates, openGraphHref } = buildLocaleSeo(locale, "/privacy");
  return {
    title: t("title"),
    description:
      "LocalePack's privacy policy: how we collect, use, and protect your data. Files are auto-deleted after 7 days. Payments handled by Stripe. No data sold to third parties.",
    alternates,
    openGraph: {
      ...openGraphHref,
    },
  };
}

export const generateStaticParams = generateLocaleStaticParams;

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-20 lg:py-32">
        <div className="section-container">
          <div className="prose prose-gray dark:prose-invert mx-auto max-w-3xl">
            <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">Privacy Policy</h1>
            <p className="mb-6 text-muted-foreground">Last updated: March 6, 2026</p>

            <p className="text-muted-foreground">
              This Privacy Policy describes how LocalePack (&ldquo;we&rdquo;, &ldquo;us&rdquo;,
              &ldquo;our&rdquo;) collects, uses, and discloses your information when you use our
              service, and explains your privacy rights under applicable law.
            </p>

            {/* ── 1. Information We Collect ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">1. Information We Collect</h2>
              <p className="mb-4 text-muted-foreground">When you use LocalePack, we collect:</p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>Email address:</strong> Used for order confirmations and download links.
                </li>
                <li>
                  <strong>Uploaded files:</strong> Your i18n source files (e.g. messages.json) are
                  processed for translation and stored for 7 days.
                </li>
                <li>
                  <strong>Payment information:</strong> Processed securely by Stripe; we never store
                  card details.
                </li>
                <li>
                  <strong>Usage data:</strong> IP address, browser type, pages visited, and time
                  spent — collected automatically via Vercel Analytics to improve our service.
                </li>
              </ul>
            </section>

            {/* ── 2. How We Use Your Information ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">2. How We Use Your Information</h2>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>Process and deliver your translation orders.</li>
                <li>Send order confirmations and download links via email.</li>
                <li>Provide customer support when you contact us.</li>
                <li>Improve our translation service and user experience.</li>
                <li>Comply with legal obligations.</li>
              </ul>
            </section>

            {/* ── 3. Legal Basis for Processing (GDPR) ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">
                3. Legal Basis for Processing (GDPR — EEA Residents)
              </h2>
              <p className="mb-4 text-muted-foreground">
                If you are located in the European Economic Area (EEA), we process your personal
                data under the following legal bases as defined in Article 6 of the GDPR:
              </p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>Contract performance (Art. 6(1)(b)):</strong> Processing necessary to
                  provide the translation service you requested.
                </li>
                <li>
                  <strong>Legal obligation (Art. 6(1)(c)):</strong> Processing required to comply
                  with applicable law (e.g. payment records).
                </li>
                <li>
                  <strong>Legitimate interests (Art. 6(1)(f)):</strong> Processing necessary for our
                  legitimate interests such as security, fraud prevention, and service improvement,
                  provided those interests are not overridden by your rights.
                </li>
                <li>
                  <strong>Consent (Art. 6(1)(a)):</strong> Where you have given explicit consent,
                  such as accepting analytics. You may withdraw consent at any time without
                  affecting the lawfulness of prior processing.
                </li>
              </ul>
            </section>

            {/* ── 4. Data Retention ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">4. Data Retention</h2>
              <p className="mb-4 text-muted-foreground">
                We store your source files and generated translations for <strong>7 days</strong> so
                you can re-download them. After 7 days, all files are permanently deleted from our
                servers.
              </p>
              <p className="text-muted-foreground">
                Your email address and order history are retained for customer support and legal
                compliance purposes (e.g. financial records required by law). Usage data collected
                via analytics is retained for a shorter period unless retention is necessary for
                security or legal purposes.
              </p>
            </section>

            {/* ── 5. Third-Party Services ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">5. Third-Party Service Providers</h2>
              <p className="mb-4 text-muted-foreground">
                We share your data only with the following service providers that process it on our
                behalf:
              </p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>OpenAI (OpenAI, LLC — US):</strong> Powers our AI translations. Your
                  content is sent to OpenAI&apos;s API for processing. OpenAI does not use API data
                  to train its models by default. Data is transferred under Standard Contractual
                  Clauses.{" "}
                  <a
                    href="https://openai.com/policies/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    OpenAI Privacy Policy
                  </a>
                  .
                </li>
                <li>
                  <strong>Stripe (Stripe, Inc. — US):</strong> Handles payment processing securely.
                  Subject to SCC for EU transfers.{" "}
                  <a
                    href="https://stripe.com/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Stripe Privacy Policy
                  </a>
                  .
                </li>
                <li>
                  <strong>Supabase (Supabase, Inc. — US):</strong> Provides our database and file
                  storage infrastructure. Subject to SCC for EU transfers.{" "}
                  <a
                    href="https://supabase.com/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Supabase Privacy Policy
                  </a>
                  .
                </li>
                <li>
                  <strong>Vercel (Vercel, Inc. — US):</strong> Hosts our website and collects
                  aggregated usage analytics (page views, referrers). Subject to SCC for EU
                  transfers.{" "}
                  <a
                    href="https://vercel.com/legal/privacy-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Vercel Privacy Policy
                  </a>
                  .
                </li>
              </ul>
              <p className="mt-4 text-muted-foreground">
                We do not sell or share your personal data with any other third parties.
              </p>
            </section>

            {/* ── 6. International Data Transfers ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">6. International Data Transfers</h2>
              <p className="text-muted-foreground">
                Our service providers are located in the United States. When transferring personal
                data outside the European Economic Area (EEA), we ensure appropriate safeguards are
                in place in accordance with GDPR Chapter V, including Standard Contractual Clauses
                (SCCs) approved by the European Commission. A copy of the applicable safeguards can
                be requested by contacting us.
              </p>
            </section>

            {/* ── 7. Data Security ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">7. Data Security</h2>
              <p className="text-muted-foreground">
                We implement industry-standard security measures including encryption in transit
                (HTTPS) and at rest. All file uploads and downloads use secure, signed URLs with
                limited validity. While we strive to use commercially reasonable means to protect
                your data, no method of transmission over the Internet is 100% secure.
              </p>
            </section>

            {/* ── 8. Your Rights (GDPR) ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">
                8. Your Rights Under GDPR (EEA Residents)
              </h2>
              <p className="mb-4 text-muted-foreground">
                If you are located in the EEA, you have the following rights:
              </p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>Right of Access (Art. 15):</strong> Request a copy of the personal data we
                  hold about you.
                </li>
                <li>
                  <strong>Right to Rectification (Art. 16):</strong> Request correction of
                  inaccurate or incomplete personal data.
                </li>
                <li>
                  <strong>Right to Erasure (Art. 17):</strong> Request deletion of your personal
                  data where there is no compelling reason for continued processing.
                </li>
                <li>
                  <strong>Right to Restriction of Processing (Art. 18):</strong> Request that we
                  restrict processing of your personal data in certain circumstances.
                </li>
                <li>
                  <strong>Right to Data Portability (Art. 20):</strong> Receive your personal data
                  in a structured, machine-readable format.
                </li>
                <li>
                  <strong>Right to Object (Art. 21):</strong> Object to processing based on
                  legitimate interests.
                </li>
                <li>
                  <strong>Rights Related to Automated Decision-Making (Art. 22):</strong> Not to be
                  subject to decisions based solely on automated processing that produce significant
                  effects.
                </li>
                <li>
                  <strong>Right to Withdraw Consent:</strong> Withdraw consent at any time where
                  processing is based on consent, without affecting prior lawful processing.
                </li>
                <li>
                  <strong>Right to Lodge a Complaint:</strong> Lodge a complaint with the data
                  protection supervisory authority in your country of residence or the competent EU
                  member state authority.
                </li>
              </ul>
              <p className="mt-4 text-muted-foreground">
                To exercise any of the above rights, contact us at the details in Section 11. We
                will respond within 30 days. We may need to verify your identity before processing
                your request.
              </p>
            </section>

            {/* ── 9. California Privacy Rights (CCPA/CPRA) ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">
                9. California Privacy Rights (CCPA / CPRA)
              </h2>
              <p className="mb-4 text-muted-foreground">
                If you are a California resident, the California Consumer Privacy Act (CCPA) as
                amended by the California Privacy Rights Act (CPRA) grants you the following rights:
              </p>
              <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
                <li>
                  <strong>Right to Know:</strong> Request disclosure of the categories and specific
                  pieces of personal information we have collected, the sources, the business
                  purpose, and the categories of third parties with whom we share it.
                </li>
                <li>
                  <strong>Right to Delete:</strong> Request deletion of personal information we have
                  collected from you, subject to certain exceptions.
                </li>
                <li>
                  <strong>Right to Correct:</strong> Request correction of inaccurate personal
                  information.
                </li>
                <li>
                  <strong>Right to Opt-Out of Sale or Sharing:</strong> We do not sell personal
                  information. If you believe analytics data constitutes &ldquo;sharing&rdquo; under
                  CPRA, you may opt out by contacting us.
                </li>
                <li>
                  <strong>Right to Non-Discrimination:</strong> We will not discriminate against you
                  for exercising any CCPA rights.
                </li>
              </ul>
              <p className="mt-4 text-muted-foreground">
                <strong>Categories of personal information collected:</strong> Identifiers (email
                address, IP address); commercial information (order history, payment records);
                internet activity (pages visited, browser type).
              </p>
              <p className="mt-2 text-muted-foreground">
                To submit a CCPA request, contact us using the details in Section 11. We will
                respond within 45 days of receiving a verifiable consumer request.
              </p>
            </section>

            {/* ── 10. Children's Privacy ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">10. Children&apos;s Privacy</h2>
              <p className="text-muted-foreground">
                Our service is not directed to anyone under the age of 16 (or 13 in the United
                States under COPPA). We do not knowingly collect personal information from children
                below the applicable minimum age. If you believe a child has provided us with
                personal data, please contact us and we will delete it promptly.
              </p>
            </section>

            {/* ── 11. Law Enforcement Disclosure ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">11. Law Enforcement Disclosure</h2>
              <p className="text-muted-foreground">
                Under certain circumstances, we may be required to disclose your personal data if
                required to do so by law or in response to valid requests by public authorities
                (e.g. a court or government agency), or where disclosure is necessary to protect the
                rights or safety of any person.
              </p>
            </section>

            {/* ── 12. Changes ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">12. Changes to This Policy</h2>
              <p className="text-muted-foreground">
                We may update this Privacy Policy from time to time. We will notify you of material
                changes by posting the new policy on this page and updating the &ldquo;Last
                updated&rdquo; date. We recommend reviewing this policy periodically.
              </p>
            </section>

            {/* ── 13. Contact ── */}
            <section className="mb-8">
              <h2 className="mb-4 text-xl font-semibold">13. Contact Us</h2>
              <p className="text-muted-foreground">
                For privacy-related questions or to exercise your rights, visit our{" "}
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
