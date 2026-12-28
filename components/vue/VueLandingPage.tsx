"use client";

import { useState } from "react";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import RelatedGuides from "@/components/landing/RelatedGuides";
import SuccessCases from "@/components/landing/SuccessCases";

import VueCodeExample from "./VueCodeExample";
import VueComparison from "./VueComparison";
import VueExampleModal from "./VueExampleModal";
import VueFAQ from "./VueFAQ";
import VueFeatures from "./VueFeatures";
import VueFinalCTA from "./VueFinalCTA";
import VueHero from "./VueHero";
import VueHowItWorks from "./VueHowItWorks";
import VuePricingEstimator from "./VuePricingEstimator";
import VueTestimonials from "./VueTestimonials";

export default function VueLandingPage() {
  const [isExampleModalOpen, setIsExampleModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <VueHero onOpenExample={() => setIsExampleModalOpen(true)} />
        <VueHowItWorks />
        <VuePricingEstimator />
        <VueFeatures />
        <VueCodeExample />
        <VueComparison />
        <SuccessCases />
        <VueTestimonials />
        <VueFAQ />
        <RelatedGuides path="/vue" />
        <VueFinalCTA />
      </main>
      <Footer />
      <VueExampleModal open={isExampleModalOpen} onOpenChange={setIsExampleModalOpen} />
    </div>
  );
}
