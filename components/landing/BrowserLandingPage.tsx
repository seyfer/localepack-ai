"use client";

import { useState } from "react";
import BrowserPlatformNotes from "@/components/landing/BrowserPlatformNotes";
import BrowserTechSection from "@/components/landing/BrowserTechSection";
import Comparison from "@/components/landing/Comparison";
import ExampleModal from "@/components/landing/ExampleModal";
import FAQ from "@/components/landing/FAQ";
import Features from "@/components/landing/Features";
import FinalCTA from "@/components/landing/FinalCTA";
import Footer from "@/components/landing/Footer";
import Header from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import PricingEstimator from "@/components/landing/PricingEstimator";
import RelatedGuides from "@/components/landing/RelatedGuides";
import SuccessCases from "@/components/landing/SuccessCases";
import Testimonials from "@/components/landing/Testimonials";
import { BrowserProvider } from "@/contexts/BrowserContext";
import { BrowserConfig, browserConfigs, defaultBrowserConfig } from "@/lib/browserConfig";
import { useMessages } from "next-intl";

interface BrowserLandingPageProps {
  browserId: string;
}

export default function BrowserLandingPage({ browserId }: BrowserLandingPageProps) {
  const [isExampleModalOpen, setIsExampleModalOpen] = useState(false);
  const messages = useMessages();
  const browserMsgs = ((messages?.browserConfig as Record<string, Partial<BrowserConfig>>)?.[
    browserId
  ] ?? {}) as Partial<BrowserConfig>;
  const staticConfig = browserConfigs[browserId] ?? defaultBrowserConfig;
  const config = {
    ...staticConfig,
    ...browserMsgs,
    techSection: {
      ...staticConfig.techSection,
      ...browserMsgs.techSection,
      ...(staticConfig.techSection.blogLink
        ? {
            blogLink: {
              ...staticConfig.techSection.blogLink,
              ...browserMsgs.techSection?.blogLink,
            },
          }
        : {}),
    },
  };

  return (
    <BrowserProvider config={config}>
      <div className="min-h-screen bg-background">
        <Header />
        <main>
          <Hero onOpenExample={() => setIsExampleModalOpen(true)} />
          <HowItWorks />
          <PricingEstimator />
          <Features />
          <BrowserTechSection />
          <BrowserPlatformNotes />
          <Comparison />
          <SuccessCases />
          <Testimonials />
          <FAQ />
          <RelatedGuides path={config.path} />
          <FinalCTA />
        </main>
        <Footer />
        <ExampleModal open={isExampleModalOpen} onOpenChange={setIsExampleModalOpen} />
      </div>
    </BrowserProvider>
  );
}
