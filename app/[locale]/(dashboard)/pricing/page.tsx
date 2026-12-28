import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { checkoutAction } from "@/lib/payments/actions";
import { getStripePrices, getStripeProducts } from "@/lib/payments/stripe";
import { Check } from "lucide-react";
import { setRequestLocale } from "next-intl/server";

import { SubmitButton } from "./submit-button";

export default async function PricingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  notFound();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Suspense fallback={<PricingPageSkeleton />}>
        <PricingContent />
      </Suspense>
    </main>
  );
}

async function PricingContent() {
  // Access cookies first to opt into dynamic rendering before any Date.now() usage
  await cookies();

  const [prices, products] = await Promise.all([getStripePrices(), getStripeProducts()]);

  const basePlan = products.find(product => product.name === "Base");
  const plusPlan = products.find(product => product.name === "Plus");

  const basePrice = prices.find(price => price.productId === basePlan?.id);
  const plusPrice = prices.find(price => price.productId === plusPlan?.id);

  return (
    <div className="grid md:grid-cols-2 gap-8 max-w-xl mx-auto">
      <PricingCard
        name={basePlan?.name || "Base"}
        price={basePrice?.unitAmount || 800}
        interval={basePrice?.interval || "month"}
        trialDays={basePrice?.trialPeriodDays || 7}
        features={["Unlimited Usage", "Unlimited Workspace Members", "Email Support"]}
        priceId={basePrice?.id}
      />
      <PricingCard
        name={plusPlan?.name || "Plus"}
        price={plusPrice?.unitAmount || 1200}
        interval={plusPrice?.interval || "month"}
        trialDays={plusPrice?.trialPeriodDays || 7}
        features={[
          "Everything in Base, and:",
          "Early Access to New Features",
          "24/7 Support + Slack Access",
        ]}
        priceId={plusPrice?.id}
      />
    </div>
  );
}

function PricingPageSkeleton() {
  return (
    <div className="grid md:grid-cols-2 gap-8 max-w-xl mx-auto">
      {[1, 2].map(i => (
        <div key={i} className="pt-6 animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 bg-gray-200 rounded mb-4 w-3/4"></div>
          <div className="h-10 bg-gray-200 rounded mb-6 w-1/2"></div>
          <div className="space-y-4 mb-8">
            {[1, 2, 3].map(j => (
              <div key={j} className="flex items-start">
                <div className="h-5 w-5 bg-gray-200 rounded mr-2 mt-0.5"></div>
                <div className="h-5 bg-gray-200 rounded flex-1"></div>
              </div>
            ))}
          </div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
      ))}
    </div>
  );
}

function PricingCard({
  name,
  price,
  interval,
  trialDays,
  features,
  priceId,
}: {
  name: string;
  price: number;
  interval: string;
  trialDays: number;
  features: string[];
  priceId?: string;
}) {
  return (
    <div className="pt-6">
      <h2 className="text-2xl font-medium text-gray-900 mb-2">{name}</h2>
      <p className="text-sm text-gray-600 mb-4">with {trialDays} day free trial</p>
      <p className="text-4xl font-medium text-gray-900 mb-6">
        ${price / 100}{" "}
        <span className="text-xl font-normal text-gray-600">per user / {interval}</span>
      </p>
      <ul className="space-y-4 mb-8">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start">
            <Check className="h-5 w-5 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
            <span className="text-gray-700">{feature}</span>
          </li>
        ))}
      </ul>
      <form action={checkoutAction}>
        <input type="hidden" name="priceId" value={priceId} />
        <SubmitButton />
      </form>
    </div>
  );
}
