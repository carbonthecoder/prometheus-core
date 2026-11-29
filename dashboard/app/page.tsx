import React from "react";
import { PixelNavbar } from "@/components/pixel-navbar";
import { WaitlistHero } from "@/components/waitlist-hero";
import { ModulesShowcase } from "@/components/modules-showcase";
import { WowSections } from "@/components/wow-sections";
import { FaqSection } from "@/components/faq-accordion";
import { PixelFooter } from "@/components/pixel-footer";
import { ScrollReveal } from "@/components/scroll-reveal";

export default function HomePage() {
  return (
    <div className="min-h-screen pixel-grid-bg relative flex flex-col">
      {/* Subtle 3-column desktop structural mint rail lines matching Image 3 Grid System */}
      <div
        className="pointer-events-none fixed inset-0 max-w-[1920px] mx-auto hidden 2xl:block z-0"
        aria-hidden="true"
      >
        <div className="absolute top-0 bottom-0 left-[390px] w-px bg-[#B5FF84]/15" />
        <div className="absolute top-0 bottom-0 right-[355px] w-px bg-[#B5FF84]/15" />
        <div className="absolute top-0 bottom-0 right-[355px] w-10 -translate-x-full diagonal-hatch opacity-40" />
      </div>

      <PixelNavbar />

      <main className="relative z-10 flex-1 animate-page-in">
        <WaitlistHero />
        <ScrollReveal>
          <ModulesShowcase />
        </ScrollReveal>
        <ScrollReveal>
          <WowSections />
        </ScrollReveal>
        <ScrollReveal>
          <FaqSection />
        </ScrollReveal>
      </main>

      <PixelFooter />
    </div>
  );
}
