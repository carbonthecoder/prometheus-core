import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PixelNavbar } from "@/components/pixel-navbar";
import { FaqSection } from "@/components/faq-accordion";
import { PixelFooter } from "@/components/pixel-footer";

export default function FaqPage() {
  return (
    <div className="min-h-screen pixel-grid-bg flex flex-col">
      <PixelNavbar />

      <main className="flex-1">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[10px] sm:text-xs uppercase tracking-widest text-[#ECECEC]/70 hover:text-[#B5FF84] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO HOME</span>
          </Link>
        </div>

        <FaqSection />
      </main>

      <PixelFooter />
    </div>
  );
}
