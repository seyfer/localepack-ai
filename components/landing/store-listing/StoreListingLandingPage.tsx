"use client";

import { Footer, Header } from "@/components/landing";
import RelatedGuides from "@/components/landing/RelatedGuides";
import SuccessCases from "@/components/landing/SuccessCases";

import StoreListingCodeExample from "./StoreListingCodeExample";
import StoreListingComparison from "./StoreListingComparison";
import StoreListingFAQ from "./StoreListingFAQ";
import StoreListingFeatures from "./StoreListingFeatures";
import StoreListingFinalCTA from "./StoreListingFinalCTA";
import StoreListingHero from "./StoreListingHero";
import StoreListingHowItWorks from "./StoreListingHowItWorks";
import StoreListingPricingEstimator from "./StoreListingPricingEstimator";
import StoreListingTestimonials from "./StoreListingTestimonials";

const StoreListingLandingPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <StoreListingHero />
        <StoreListingHowItWorks />
        <StoreListingPricingEstimator />
        <StoreListingFeatures />
        <StoreListingCodeExample />
        <StoreListingComparison />
        <SuccessCases />
        <StoreListingTestimonials />
        <StoreListingFAQ />
        <RelatedGuides path="/store-listing" />
        <StoreListingFinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default StoreListingLandingPage;
