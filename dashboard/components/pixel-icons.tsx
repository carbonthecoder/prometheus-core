import React from "react";

export function PixelChevron({
  direction = "down",
  className = "w-5 h-3.5",
}: {
  direction?: "up" | "down";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 7 4"
      fill="currentColor"
      className={`pixelated shrink-0 ${className}`}
      aria-hidden="true"
    >
      {direction === "down" ? (
        <>
          <rect x="0" y="0" width="1" height="1" />
          <rect x="6" y="0" width="1" height="1" />
          <rect x="1" y="1" width="1" height="1" />
          <rect x="5" y="1" width="1" height="1" />
          <rect x="2" y="2" width="1" height="1" />
          <rect x="4" y="2" width="1" height="1" />
          <rect x="3" y="3" width="1" height="1" />
        </>
      ) : (
        <>
          <rect x="3" y="0" width="1" height="1" />
          <rect x="2" y="1" width="1" height="1" />
          <rect x="4" y="1" width="1" height="1" />
          <rect x="1" y="2" width="1" height="1" />
          <rect x="5" y="2" width="1" height="1" />
          <rect x="0" y="3" width="1" height="1" />
          <rect x="6" y="3" width="1" height="1" />
        </>
      )}
    </svg>
  );
}

export function PixelArrow({
  direction = "right",
  className = "w-8 h-6",
}: {
  direction?: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 9 7"
      fill="currentColor"
      className={`pixelated shrink-0 ${className}`}
      aria-hidden="true"
    >
      {direction === "right" ? (
        <>
          <rect x="0" y="3" width="1" height="1" />
          <rect x="2" y="3" width="1" height="1" />
          <rect x="4" y="3" width="1" height="1" />
          <rect x="6" y="3" width="1" height="1" />
          <rect x="8" y="3" width="1" height="1" />
          <rect x="7" y="2" width="1" height="1" />
          <rect x="7" y="4" width="1" height="1" />
          <rect x="6" y="1" width="1" height="1" />
          <rect x="6" y="5" width="1" height="1" />
          <rect x="5" y="0" width="1" height="1" />
          <rect x="5" y="6" width="1" height="1" />
        </>
      ) : (
        <>
          <rect x="8" y="3" width="1" height="1" />
          <rect x="6" y="3" width="1" height="1" />
          <rect x="4" y="3" width="1" height="1" />
          <rect x="2" y="3" width="1" height="1" />
          <rect x="0" y="3" width="1" height="1" />
          <rect x="1" y="2" width="1" height="1" />
          <rect x="1" y="4" width="1" height="1" />
          <rect x="2" y="1" width="1" height="1" />
          <rect x="2" y="5" width="1" height="1" />
          <rect x="3" y="0" width="1" height="1" />
          <rect x="3" y="6" width="1" height="1" />
        </>
      )}
    </svg>
  );
}

/**
 * Custom 16-bit Pixel Bot Helmet / Glowing Mint-Visor Mascot
 * Rendered purely with crisp SVG pixel rects (zero image lag, sharp at any scale).
 */
export function PixelBotMascot({ className = "w-64 sm:w-80 h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`pixelated select-none ${className}`}
      aria-label="Prometheus Pixel Bot Mascot"
    >
      {/* Top Beanie / Antenna Crest */}
      <rect x="11" y="0" width="2" height="1" fill="#B5FF84" />
      <rect x="11" y="1" width="2" height="1" fill="#6544BA" />
      <rect x="7" y="2" width="10" height="1" fill="#0B0B0D" />
      <rect x="6" y="3" width="12" height="2" fill="#282828" />
      <rect x="7" y="3" width="10" height="1" fill="#3D3D42" />
      {/* Helmet Outline & Obsidian Chassis */}
      <rect x="5" y="5" width="14" height="13" fill="#0B0B0D" />
      <rect x="4" y="7" width="16" height="8" fill="#0B0B0D" />
      <rect x="6" y="6" width="12" height="11" fill="#1F1F24" />
      {/* Left/Right Violet Audio Ears */}
      <rect x="3" y="8" width="2" height="5" fill="#0B0B0D" />
      <rect x="4" y="9" width="1" height="3" fill="#6544BA" />
      <rect x="19" y="8" width="2" height="5" fill="#0B0B0D" />
      <rect x="19" y="9" width="1" height="3" fill="#6544BA" />
      {/* Helmet Specular Highlight */}
      <rect x="7" y="6" width="3" height="1" fill="#ECECEC" />
      <rect x="6" y="7" width="1" height="1" fill="#ECECEC" />
      {/* Visor Frame */}
      <rect x="6" y="8" width="12" height="5" fill="#0B0B0D" />
      {/* Mint Green Glowing Pixel Shades */}
      <rect x="7" y="9" width="4" height="3" fill="#B5FF84" />
      <rect x="13" y="9" width="4" height="3" fill="#B5FF84" />
      <rect x="11" y="9" width="2" height="1" fill="#679C44" />
      {/* Visor White Shine Pixels */}
      <rect x="7" y="9" width="1" height="1" fill="#ECECEC" />
      <rect x="13" y="9" width="1" height="1" fill="#ECECEC" />
      {/* Lower Steel Jaw / Vent Grille */}
      <rect x="7" y="14" width="10" height="3" fill="#282828" />
      <rect x="8" y="15" width="1" height="1" fill="#ECECEC" />
      <rect x="10" y="15" width="1" height="1" fill="#ECECEC" />
      <rect x="12" y="15" width="1" height="1" fill="#ECECEC" />
      <rect x="14" y="15" width="1" height="1" fill="#ECECEC" />
      {/* Neck & Violet / Mint Armor Shoulders */}
      <rect x="8" y="18" width="8" height="2" fill="#0B0B0D" />
      <rect x="9" y="18" width="6" height="1" fill="#282828" />
      <rect x="4" y="19" width="16" height="5" fill="#0B0B0D" />
      <rect x="5" y="20" width="14" height="4" fill="#6544BA" />
      {/* Gold/Mint Chain Accent across Collar */}
      <rect x="7" y="20" width="1" height="2" fill="#B5FF84" />
      <rect x="8" y="21" width="2" height="1" fill="#B5FF84" />
      <rect x="10" y="22" width="4" height="1" fill="#B5FF84" />
      <rect x="14" y="21" width="2" height="1" fill="#B5FF84" />
      <rect x="16" y="20" width="1" height="2" fill="#B5FF84" />
    </svg>
  );
}
