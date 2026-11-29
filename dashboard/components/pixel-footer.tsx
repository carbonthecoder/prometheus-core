import React from "react";

export function PixelFooter() {
  return (
    <footer className="relative w-full border-t border-[#282828] pt-12 sm:pt-16 overflow-hidden bg-[#141416]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between text-[10px] sm:text-xs tracking-widest uppercase text-[#B5FF84] mb-6">
        <span>PROMETHEUS</span>
        <span>BUILT FOR DISCORD</span>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <h2 className="font-pixel text-center text-[#ECECEC] text-2xl sm:text-5xl lg:text-6xl leading-[1.3] tracking-tight uppercase select-none mb-6">
          THANKS
          <br />
          FOR VISITING
        </h2>
      </div>

      {/* Edge-to-edge solid PROMETHEUS wordmark: green by default, dark/mint-outline on hover */}
      <div className="w-full px-2 sm:px-6 pb-8 overflow-hidden text-center">
        <p className="font-pixel text-[clamp(2.4rem,10.2vw,9.2rem)] leading-none tracking-tight uppercase select-none text-[#B5FF84] transition-all duration-300 hover:text-[#141416] hover:[-webkit-text-stroke:2px_#B5FF84] cursor-default">
          PROMETHEUS
        </p>
      </div>

      <div className="relative w-full bg-[#171717] border-t border-[#282828] py-4">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] sm:text-xs uppercase text-[#ECECEC]/75 tracking-widest">
          <span>&copy;2026 PROMETHEUS</span>
          <div className="flex flex-wrap items-center justify-center gap-2 text-center">
            <span>MADE WITH &lt;3 &amp; A LOT OF COFFEE</span>
            <span className="text-[#282828]">&bull;</span>
            <span>DEVELOPED BY</span>
            <a
              href="https://carbon.is-a.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#282828] bg-[#121214] text-[#B5FF84] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B5FF84] hover:bg-[#B5FF84] hover:text-black hover:shadow-[0_0_16px_rgba(181,255,132,0.35)]"
            >
              <span className="font-bold">IBRAHIM</span>
              <span className="opacity-70 group-hover:opacity-100 transition-opacity">
                (CARBON.IS-A.DEV)
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
