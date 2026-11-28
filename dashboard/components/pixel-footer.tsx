import React from "react";
import Link from "next/link";
import { PixelBotMascot } from "./pixel-icons";

const MINT_PIXELS = [
  { x: 0, y: 0, w: 32, h: 32, c: "#1D1D1F" },
  { x: 32, y: 16, w: 32, h: 32, c: "#282828" },
  { x: 64, y: 0, w: 28, h: 28, c: "#1D1D1F" },
  { x: 16, y: 40, w: 48, h: 48, c: "#B5FF84" },
  { x: 84, y: 32, w: 36, h: 36, c: "#1D1D1F" },
  { x: 120, y: 56, w: 32, h: 32, c: "#282828" },
  { x: 152, y: 24, w: 28, h: 28, c: "#1D1D1F" },
];

export function PixelFooter() {
  return (
    <footer className="relative w-full border-t border-[#282828] pt-12 sm:pt-16 overflow-hidden bg-[#141416]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between text-[10px] sm:text-xs tracking-widest uppercase text-[#B5FF84] mb-6">
        <span>PROMETHEUS</span>
        <span>BUILT FOR DISCORD</span>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        <h2 className="font-pixel text-center text-[#ECECEC] text-2xl sm:text-5xl lg:text-6xl leading-[1.3] tracking-tight uppercase select-none">
          THANKS
          <br />
          FOR VISITING
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-6 mt-6 lg:-mt-6">
          <div className="lg:col-span-4 order-2 lg:order-1 pb-8 lg:pb-12">
            <div className="bg-[#171717] border border-[#282828] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B5FF84] p-5 text-[11px] sm:text-xs leading-relaxed text-[#ECECEC]/80 uppercase space-y-2.5">
              <p>
                ONE-TIME LIFETIME LICENSE. ZERO RECURRING SUBSCRIPTIONS. ALL
                437 COMMANDS ACROSS 10 MODULES INCLUDED.
              </p>
              <p className="text-[#ECECEC]/50">
                PRIVATE BOT INFRASTRUCTURE &bull; ALL IN DISCORD
              </p>
            </div>
          </div>

          <div className="lg:col-span-4 order-1 lg:order-2 flex justify-center relative z-20">
            <PixelBotMascot className="w-48 sm:w-56 lg:w-64 h-auto translate-y-2" />
          </div>

          <div className="lg:col-span-4 order-3 pb-8 lg:pb-12">
            <div className="bg-[#171717] border border-[#282828] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B5FF84] p-5 text-[11px] sm:text-xs leading-relaxed text-[#ECECEC]/80 uppercase space-y-2.5">
              <p>
                LIVE NOW. START A 7-DAY FREE TRIAL OR{" "}
                <Link
                  href="/#pricing"
                  className="text-[#B5FF84] underline underline-offset-4 hover:text-white"
                >
                  CLAIM A LIFETIME KEY
                </Link>
                .
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/commands" className="text-[#B5FF84] hover:underline">
                  COMMANDS (437)
                </Link>
                <span className="text-[#282828]">|</span>
                <Link href="/mail" className="text-[#ECECEC] hover:text-[#B5FF84]">
                  MAIL BOT
                </Link>
                <span className="text-[#282828]">|</span>
                <Link href="/faq" className="text-[#ECECEC] hover:text-[#B5FF84]">
                  FAQ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative w-full h-14 sm:h-16 bg-[#171717] border-t border-[#282828]" aria-hidden="true">
        <div className="absolute -top-8 left-0 flex items-end pointer-events-none opacity-60">
          {MINT_PIXELS.map((b, i) => (
            <div
              key={i}
              style={{ width: b.w / 2, height: b.h / 2, backgroundColor: b.c }}
            />
          ))}
        </div>
        <div className="h-full max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between text-[10px] sm:text-xs uppercase text-[#ECECEC]/75 tracking-widest">
          <span>&copy;2026 PROMETHEUS</span>
          <span className="text-[#B5FF84]">LIFETIME ACCESS &bull; NO DASHBOARD</span>
        </div>
      </div>
    </footer>
  );
}
