"use client";

import { useState } from "react";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import RelatedGuides from "@/components/landing/RelatedGuides";
import SuccessCases from "@/components/landing/SuccessCases";

import I18nextCodeExample from "./I18nextCodeExample";
import I18nextComparison from "./I18nextComparison";
import I18nextExampleModal from "./I18nextExampleModal";
import I18nextFAQ from "./I18nextFAQ";
import I18nextFeatures from "./I18nextFeatures";
import I18nextFinalCTA from "./I18nextFinalCTA";
import I18nextHero from "./I18nextHero";
import I18nextHowItWorks from "./I18nextHowItWorks";
import I18nextPricingEstimator from "./I18nextPricingEstimator";
import I18nextTestimonials from "./I18nextTestimonials";

export default function I18nextLandingPage() {
  const [isExampleModalOpen, setIsExampleModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <I18nextHero onOpenExample={() => setIsExampleModalOpen(true)} />
        <I18nextHowItWorks />
        <I18nextPricingEstimator />
        <I18nextFeatures />
        <I18nextCodeExample />
        <I18nextComparison />
        <SuccessCases />
        <I18nextTestimonials />
        <I18nextFAQ />
        <RelatedGuides path="/i18next" />
        <I18nextFinalCTA />
      </main>
      <Footer />
      <I18nextExampleModal open={isExampleModalOpen} onOpenChange={setIsExampleModalOpen} />
    </div>
  );
}
