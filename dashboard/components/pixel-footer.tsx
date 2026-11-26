import React from "react";
import Link from "next/link";
import { PixelBotMascot } from "./pixel-icons";

// Deterministic stepped pixel dissolve blocks matching Image 5 bottom border
const VIOLET_PIXELS_LEFT = [
  { x: 0, y: 0, w: 32, h: 32, c: "#6544BA" },
  { x: 32, y: 16, w: 32, h: 32, c: "#4F3397" },
  { x: 64, y: 0, w: 28, h: 28, c: "#6544BA" },
  { x: 16, y: 40, w: 48, h: 48, c: "#6544BA" },
  { x: 84, y: 32, w: 36, h: 36, c: "#6544BA" },
  { x: 120, y: 56, w: 32, h: 32, c: "#4F3397" },
  { x: 152, y: 24, w: 28, h: 28, c: "#6544BA" },
  { x: 184, y: 64, w: 40, h: 40, c: "#6544BA" },
  { x: 224, y: 48, w: 32, h: 32, c: "#4F3397" },
];

export function PixelFooter() {
  return (
    <footer className="relative w-full border-t border-[#282828] pt-16 sm:pt-24 overflow-hidden bg-[#171717]/60">
      {/* Top corner meta row matching WELL... / ...SEE YOU SOON */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between text-[10px] sm:text-xs tracking-widest uppercase text-[#6544BA] mb-8">
        <span>WELL...</span>
        <span>...SEE YOU SOON</span>
      </div>

      {/* Massive Staggered THANKS FOR VISITING + Side Dark Blocks + Center Mascot */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        <h2 className="font-pixel text-center text-[#ECECEC] text-2xl sm:text-5xl lg:text-7xl leading-[1.35] tracking-tight uppercase select-none">
          THANKS
          <br />
          FOR VISITING
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-6 mt-6 lg:-mt-8">
          {/* Left Dark Info Block */}
          <div className="lg:col-span-4 order-2 lg:order-1 pb-8 lg:pb-16">
            <div className="bg-[#171717]/95 border border-[#282828] p-5 text-[11px] sm:text-xs leading-relaxed text-[#ECECEC]/80 uppercase space-y-3">
              <p>
                ONE-TIME LIFETIME LICENSE. ZERO RECURRING SUBSCRIPTIONS. ALL
                200+ COMMANDS ACROSS 8 CORE MODULES INCLUDED ON LAUNCH.
              </p>
              <p className="text-[#ECECEC]/50">
                PRIVATE BOT INFRASTRUCTURE &bull; BUILT FOR EVERY DISCORD SERVER
              </p>
            </div>
          </div>

          {/* Center Pixel Bot Helmet Mascot overlapping text */}
          <div className="lg:col-span-4 order-1 lg:order-2 flex justify-center relative z-20">
            <PixelBotMascot className="w-52 sm:w-64 lg:w-72 h-auto translate-y-2" />
          </div>

          {/* Right Dark Waitlist & Roadmap Block */}
          <div className="lg:col-span-4 order-3 pb-8 lg:pb-16">
            <div className="bg-[#171717]/95 border border-[#282828] p-5 text-[11px] sm:text-xs leading-relaxed text-[#ECECEC]/80 uppercase space-y-3">
              <p>
                STILL UNDER CONSTRUCTION. JOIN THE{" "}
                <Link
                  href="/#waitlist"
                  className="text-[#B5FF84] underline underline-offset-4 hover:text-white"
                >
                  EARLY ACCESS WAITLIST
                </Link>{" "}
                FOR LAUNCH PING &amp; FIRST BUILDS.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/commands"
                  className="text-[#B5FF84] hover:underline"
                >
                  &gt;_ COMMANDS (200+)
                </Link>
                <span className="text-[#282828]">|</span>
                <Link href="/faq" className="text-[#ECECEC] hover:text-[#B5FF84]">
                  ? FAQ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Violet Eclipse Stepped Pixel Wave */}
      <div
        className="relative w-full h-16 sm:h-24 bg-[#6544BA] -mt-2"
        aria-hidden="true"
      >
        <div className="absolute -top-12 left-0 flex items-end pointer-events-none">
          {VIOLET_PIXELS_LEFT.map((b, i) => (
            <div
              key={i}
              style={{
                width: b.w,
                height: b.h,
                backgroundColor: b.c,
                marginBottom: i % 2 === 0 ? 0 : 12,
              }}
            />
          ))}
        </div>
        <div className="absolute -top-12 right-0 flex items-end flex-row-reverse pointer-events-none">
          {VIOLET_PIXELS_LEFT.map((b, i) => (
            <div
              key={i}
              style={{
                width: b.w,
                height: b.h,
                backgroundColor: b.c,
                marginBottom: i % 3 === 0 ? 0 : 14,
              }}
            />
          ))}
        </div>
        <div className="h-full max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between text-[10px] sm:text-xs uppercase text-[#ECECEC] tracking-widest">
          <span>&copy;2026 PROMETHEUS</span>
          <span>LIFETIME ACCESS &bull; NO DASHBOARD</span>
        </div>
      </div>
    </footer>
  );
}
