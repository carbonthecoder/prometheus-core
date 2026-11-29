"use client";

import React, { useState } from "react";

function CoffeeMugPixel() {
  return (
    <svg width="20" height="20" viewBox="0 0 16 16" className="inline-block shrink-0" aria-hidden="true">
      <rect x="3" y="5" width="8" height="8" rx="1" fill="#EF4444" />
      <rect x="4" y="4" width="6" height="2" fill="#ECECEC" />
      <rect x="11" y="6" width="2" height="5" fill="#6366F1" />
      <rect x="5" y="1" width="1.5" height="2" fill="#F472B6" />
      <rect x="8" y="1" width="1.5" height="2" fill="#F472B6" />
      <rect x="5" y="8" width="1.2" height="1.2" fill="#FFFFFF" />
      <rect x="8" y="8" width="1.2" height="1.2" fill="#FFFFFF" />
      <rect x="6" y="10.2" width="2.5" height="1" fill="#FFFFFF" />
    </svg>
  );
}

export function PixelFooter() {
  const [hovered, setHovered] = useState(false);

  return (
    <footer className="relative w-full border-t border-[#282828] pt-8 pb-6 overflow-hidden bg-[#141416]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between text-[10px] sm:text-xs tracking-widest uppercase text-[#ECECEC]/65 mb-5">
        <span>&copy;2026 PROMETHEUS</span>
        <span className="text-[#B5FF84]">BUILT FOR DISCORD</span>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 text-center">
        <h2 className="font-pixel text-[#ECECEC] text-xl sm:text-3xl lg:text-4xl leading-[1.3] tracking-tight uppercase select-none mb-4">
          THANKS FOR VISITING
        </h2>

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#ECECEC]/70 mb-5">
          <span>Made with &lt;3 and lots of coffee.</span>
          <CoffeeMugPixel />
          <span className="text-[#ECECEC]/35">&bull;</span>
          <span>Developed by</span>
          <a
            href="https://carbon.is-a.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-2.5 py-0.5 border border-[#282828] bg-[#171717] text-[#B5FF84] font-bold uppercase tracking-wider transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B5FF84] hover:bg-[#B5FF84] hover:text-black hover:shadow-[0_0_18px_rgba(181,255,132,0.35)]"
          >
            Ibrahim
          </a>
        </div>
      </div>

      {/* Edge-to-edge chunky rounded PROMETHEUS wordmark (clean, no moving dots) */}
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="w-full px-2 sm:px-6 overflow-hidden text-center select-none cursor-default"
      >
        <p
          className="leading-[0.88] tracking-[-0.03em] uppercase transition-all duration-300"
          style={{
            fontFamily: "'Titan One', sans-serif",
            fontSize: "clamp(2.9rem, 12.8vw, 11.5rem)",
            color: hovered ? "#141416" : "#B5FF84",
            WebkitTextStroke: hovered ? "2px #B5FF84" : "0px transparent",
          }}
        >
          PROMETHEUS
        </p>
      </div>
    </footer>
  );
}
