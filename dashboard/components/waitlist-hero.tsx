"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, HelpCircle, Terminal } from "lucide-react";

const INVITE_URL =
  "https://discord.com/oauth2/authorize?client_id=1532437892318892144&permissions=8&scope=bot%20applications.commands";

const GRID_SIZE = 44;

export function WaitlistHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [cell, setCell] = useState<{ col: number; row: number } | null>(null);

  function handleMouseMove(e: React.MouseEvent<HTMLElement>) {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const col = Math.floor((e.clientX - rect.left) / GRID_SIZE);
    const row = Math.floor((e.clientY - rect.top) / GRID_SIZE);
    setCell((prev) => (prev && prev.col === col && prev.row === row ? prev : { col, row }));
  }

  const crossCells = cell
    ? [
        { col: cell.col, row: cell.row, op: 0.18 },
        { col: cell.col - 1, row: cell.row, op: 0.07 },
        { col: cell.col + 1, row: cell.row, op: 0.07 },
        { col: cell.col, row: cell.row - 1, op: 0.07 },
        { col: cell.col, row: cell.row + 1, op: 0.07 },
      ]
    : [];

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCell(null)}
      id="hero"
      className="relative w-full border-b border-[#282828] overflow-hidden"
    >
      {/* Interactive 5-cell cursor-reactive mint pixel grid */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {crossCells.map((c) => (
          <div
            key={`${c.col}-${c.row}`}
            className="absolute transition-opacity duration-300"
            style={{
              left: c.col * GRID_SIZE,
              top: c.row * GRID_SIZE,
              width: GRID_SIZE,
              height: GRID_SIZE,
              backgroundColor: `rgba(181, 255, 132, ${c.op})`,
            }}
          />
        ))}
      </div>

      {/* Soft ambient mint glow behind headline */}
      <div
        className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-[560px] h-[220px] rounded-full bg-[#B5FF84]/8 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 pt-14 pb-10 sm:pt-20 sm:pb-12">
        <div className="max-w-4xl mx-auto text-center">
          <p className="animate-hero-1 text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[#B5FF84] mb-4">
            ALL-IN-ONE DISCORD SYSTEM &bull; ZERO MONTHLY SUBSCRIPTIONS
          </p>

          <h1 className="animate-hero-1 font-pixel text-[#ECECEC] text-3xl sm:text-5xl md:text-6xl leading-[1.22] tracking-tight uppercase mb-6">
            REPLACE 8 BOTS WITH ONE.
          </h1>

          <p className="animate-hero-2 text-xs sm:text-sm text-[#ECECEC]/80 leading-relaxed max-w-2xl mx-auto mb-8">
            <span className="text-[#B5FF84] font-semibold">Supercharge your Discord community</span>
            {" "}— 462 commands/subcommands, 0.4s anti-nuke, 21 leaderboards, 24/7 voice, and economy.
          </p>

          {/* 4-Stat Proof Bar */}
          <div className="animate-hero-2 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 max-w-2xl mx-auto mb-9">
            <div className="bg-[#121214]/90 border border-[#282828] px-3 py-3 transition-all duration-200 hover:border-[#B5FF84] hover:-translate-y-0.5">
              <p className="font-pixel text-sm sm:text-base text-[#B5FF84]">462</p>
              <p className="text-[10px] uppercase tracking-widest text-[#ECECEC]/65 mt-1">COMMANDS</p>
            </div>
            <div className="bg-[#121214]/90 border border-[#282828] px-3 py-3 transition-all duration-200 hover:border-[#B5FF84] hover:-translate-y-0.5">
              <p className="font-pixel text-sm sm:text-base text-[#ECECEC]">0.4S</p>
              <p className="text-[10px] uppercase tracking-widest text-[#ECECEC]/65 mt-1">ANTI-NUKE</p>
            </div>
            <div className="bg-[#121214]/90 border border-[#282828] px-3 py-3 transition-all duration-200 hover:border-[#B5FF84] hover:-translate-y-0.5">
              <p className="font-pixel text-sm sm:text-base text-[#ECECEC]">21</p>
              <p className="text-[10px] uppercase tracking-widest text-[#ECECEC]/65 mt-1">LEADERBOARDS</p>
            </div>
            <div className="bg-[#121214]/90 border border-[#282828] px-3 py-3 transition-all duration-200 hover:border-[#B5FF84] hover:-translate-y-0.5">
              <p className="font-pixel text-sm sm:text-base text-[#B5FF84]">24/7</p>
              <p className="text-[10px] uppercase tracking-widest text-[#ECECEC]/65 mt-1">VOICE &amp; MUSIC</p>
            </div>
          </div>

          <div className="animate-hero-3 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <a
              href={INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn bg-[#B5FF84] hover:bg-[#ECECEC] text-black font-bold text-xs sm:text-sm uppercase px-6 py-4 border border-[#B5FF84] inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5"
            >
              <span>INVITE BOT</span>
              <ExternalLink className="w-4 h-4 stroke-[2.5]" />
            </a>
            <Link
              href="#pricing"
              className="pixel-btn bg-[#171717] hover:border-[#B5FF84] text-[#ECECEC] hover:text-[#B5FF84] text-xs sm:text-sm uppercase px-6 py-4 border-2 border-[#282828] inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5"
            >
              <span>GET LIFETIME KEY</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </Link>
            <Link
              href="/commands"
              className="pixel-btn bg-[#171717] hover:border-[#B5FF84] text-[#ECECEC] hover:text-[#B5FF84] text-xs sm:text-sm uppercase px-6 py-4 border border-[#282828] inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5"
            >
              <Terminal className="w-4 h-4 text-[#B5FF84]" />
              <span>EXPLORE 462 COMMANDS</span>
            </Link>
            <Link
              href="/faq"
              className="pixel-btn inline-flex items-center gap-2 px-5 py-4 bg-[#171717] border border-[#282828] hover:border-[#B5FF84] text-xs uppercase text-[#ECECEC] hover:text-[#B5FF84] transition-all duration-200 hover:-translate-y-0.5"
            >
              <HelpCircle className="w-4 h-4 text-[#B5FF84]" />
              <span>FAQ</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Edge-to-edge letter-by-letter green-border wordmark */}
      <div className="animate-hero-4 relative z-10 w-full pb-8 overflow-hidden select-none text-center">
        <p className="font-pixel w-full flex justify-between px-1 sm:px-2 text-[clamp(2rem,8.8vw,8.2rem)] leading-none tracking-tight uppercase">
          {"PROMETHEUS".split("").map((ch, idx) => (
            <span
              key={idx}
              className="inline-block text-transparent [-webkit-text-stroke:1.5px_rgba(181,255,132,0.4)] transition-all duration-200 hover:text-[#B5FF84] hover:[-webkit-text-stroke:1.5px_#B5FF84] hover:-translate-y-1 cursor-default"
            >
              {ch}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
