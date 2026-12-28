"use client";

import { useState } from "react";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import RelatedGuides from "@/components/landing/RelatedGuides";
import SuccessCases from "@/components/landing/SuccessCases";

import ReactNativeCodeExample from "./ReactNativeCodeExample";
import ReactNativeComparison from "./ReactNativeComparison";
import ReactNativeExampleModal from "./ReactNativeExampleModal";
import ReactNativeFAQ from "./ReactNativeFAQ";
import ReactNativeFeatures from "./ReactNativeFeatures";
import ReactNativeFinalCTA from "./ReactNativeFinalCTA";
import ReactNativeHero from "./ReactNativeHero";
import ReactNativeHowItWorks from "./ReactNativeHowItWorks";
import ReactNativePricingEstimator from "./ReactNativePricingEstimator";
import ReactNativeTestimonials from "./ReactNativeTestimonials";

export default function ReactNativeLandingPage() {
  const [isExampleModalOpen, setIsExampleModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <ReactNativeHero onOpenExample={() => setIsExampleModalOpen(true)} />
        <ReactNativeHowItWorks />
        <ReactNativePricingEstimator />
        <ReactNativeFeatures />
        <ReactNativeCodeExample />
        <ReactNativeComparison />
        <SuccessCases />
        <ReactNativeTestimonials />
        <ReactNativeFAQ />
        <RelatedGuides path="/react-native" />
        <ReactNativeFinalCTA />
      </main>
      <Footer />
      <ReactNativeExampleModal open={isExampleModalOpen} onOpenChange={setIsExampleModalOpen} />
    </div>
  );
}
