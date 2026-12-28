"use client";

import { useState } from "react";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import RelatedGuides from "@/components/landing/RelatedGuides";
import SuccessCases from "@/components/landing/SuccessCases";

import ReactI18nextCodeExample from "./ReactI18nextCodeExample";
import ReactI18nextComparison from "./ReactI18nextComparison";
import ReactI18nextExampleModal from "./ReactI18nextExampleModal";
import ReactI18nextFAQ from "./ReactI18nextFAQ";
import ReactI18nextFeatures from "./ReactI18nextFeatures";
import ReactI18nextFinalCTA from "./ReactI18nextFinalCTA";
import ReactI18nextHero from "./ReactI18nextHero";
import ReactI18nextHowItWorks from "./ReactI18nextHowItWorks";
import ReactI18nextPricingEstimator from "./ReactI18nextPricingEstimator";
import ReactI18nextTestimonials from "./ReactI18nextTestimonials";

export default function ReactI18nextLandingPage() {
  const [isExampleModalOpen, setIsExampleModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <ReactI18nextHero onOpenExample={() => setIsExampleModalOpen(true)} />
        <ReactI18nextHowItWorks />
        <ReactI18nextPricingEstimator />
        <ReactI18nextFeatures />
        <ReactI18nextCodeExample />
        <ReactI18nextComparison />
        <SuccessCases />
        <ReactI18nextTestimonials />
        <ReactI18nextFAQ />
        <RelatedGuides path="/react-i18next" />
        <ReactI18nextFinalCTA />
      </main>
      <Footer />
      <ReactI18nextExampleModal open={isExampleModalOpen} onOpenChange={setIsExampleModalOpen} />
    </div>
  );
}
