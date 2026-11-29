"use client";

import React, { useRef, useState } from "react";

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
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setEyeOffset({
      x: Math.max(-1, Math.min(1, nx)) * 5,
      y: Math.max(-1, Math.min(1, ny)) * 5,
    });
  }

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

        {/* Centered Image-3 style credit line above the big wordmark */}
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

      {/* Edge-to-edge Image-2 chunky rounded wordmark with 3 cursor-tracking eye-dots */}
      <div
        ref={wrapRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setEyeOffset({ x: 0, y: 0 });
        }}
        className="w-full px-2 sm:px-6 overflow-hidden text-center select-none cursor-default"
      >
        <div
          className="relative inline-flex items-center justify-center leading-[0.88] tracking-[-0.03em] uppercase transition-colors duration-300"
          style={{
            fontFamily: "'Titan One', sans-serif",
            fontSize: "clamp(2.9rem, 12.8vw, 11.5rem)",
            color: hovered ? "#141416" : "#B5FF84",
            WebkitTextStroke: hovered ? "2px #B5FF84" : "0px transparent",
          }}
        >
          {"PROMETHEUS".split("").map((ch, idx) => {
            // Put the 3 tracking eye-dots inside P (0), R (1), and O (2)
            const hasDot = idx === 0 || idx === 1 || idx === 2;
            const dotTop = idx === 2 ? "48%" : "36%";
            return (
              <span key={idx} className="relative inline-block">
                {ch}
                {hasDot && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 rounded-full transition-transform duration-100 ease-out"
                    style={{
                      top: dotTop,
                      width: "0.14em",
                      height: "0.14em",
                      backgroundColor: hovered ? "#B5FF84" : "#141416",
                      transform: `translate(calc(-50% + ${eyeOffset.x}px), calc(-50% + ${eyeOffset.y}px))`,
                    }}
                  />
                )}
              </span>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
