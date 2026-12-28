"use client";

import { useState } from "react";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import RelatedGuides from "@/components/landing/RelatedGuides";
import SuccessCases from "@/components/landing/SuccessCases";

import NextjsCodeExample from "./NextjsCodeExample";
import NextjsComparison from "./NextjsComparison";
import NextjsExampleModal from "./NextjsExampleModal";
import NextjsFAQ from "./NextjsFAQ";
import NextjsFeatures from "./NextjsFeatures";
import NextjsFinalCTA from "./NextjsFinalCTA";
import NextjsHero from "./NextjsHero";
import NextjsHowItWorks from "./NextjsHowItWorks";
import NextjsPricingEstimator from "./NextjsPricingEstimator";
import NextjsTestimonials from "./NextjsTestimonials";

export default function NextjsLandingPage() {
  const [isExampleModalOpen, setIsExampleModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <NextjsHero onOpenExample={() => setIsExampleModalOpen(true)} />
        <NextjsHowItWorks />
        <NextjsPricingEstimator />
        <NextjsFeatures />
        <NextjsCodeExample />
        <NextjsComparison />
        <SuccessCases />
        <NextjsTestimonials />
        <NextjsFAQ />
        <RelatedGuides path="/nextjs" />
        <NextjsFinalCTA />
      </main>
      <Footer />
      <NextjsExampleModal open={isExampleModalOpen} onOpenChange={setIsExampleModalOpen} />
    </div>
  );
}
