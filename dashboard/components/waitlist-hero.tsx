"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, HelpCircle, Terminal } from "lucide-react";

export function WaitlistHero() {
  const [copiedTrial, setCopiedTrial] = useState(false);

  function copyTrial() {
    navigator.clipboard?.writeText("/trial start").catch(() => {});
    setCopiedTrial(true);
    setTimeout(() => setCopiedTrial(false), 1800);
  }

  return (
    <section
      id="hero"
      className="relative max-w-[1440px] mx-auto px-4 sm:px-8 pt-14 pb-14 sm:pt-20 sm:pb-16 border-b border-[#282828] overflow-hidden"
    >
      {/* Soft ambient mint glow behind headline */}
      <div
        className="pointer-events-none absolute top-12 left-1/2 -translate-x-1/2 w-[560px] h-[220px] rounded-full bg-[#B5FF84]/8 blur-3xl"
        aria-hidden="true"
      />
      <div className="hidden lg:block absolute top-8 left-8 w-3 h-3 bg-[#B5FF84]" />
      <div className="hidden lg:block absolute top-8 right-8 w-3 h-3 bg-[#B5FF84]/40" />

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <p className="animate-hero-1 text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[#B5FF84] mb-4">
          ALL-IN-ONE DISCORD SYSTEM &bull; NO DASHBOARD NEEDED
        </p>

        <h1 className="animate-hero-1 font-pixel text-[#ECECEC] text-3xl sm:text-5xl md:text-6xl leading-[1.22] tracking-tight uppercase mb-6">
          REPLACE 8 BOTS WITH ONE.
        </h1>

        <p className="animate-hero-2 text-xs sm:text-sm text-[#ECECEC]/75 uppercase leading-relaxed max-w-2xl mx-auto mb-7">
          460+ COMMANDS. ANTI-NUKE, 21-MODE LEADERBOARDS, 24/7 VC, TICKETS, GAMES, AND ECONOMY IN ONE DARK-MODE BOT.
        </p>

        <div className="animate-hero-2 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[10px] uppercase tracking-widest text-[#ECECEC]/75 mb-9">
          <span className="px-3 py-1.5 border border-[#282828] bg-[#121214] text-[#B5FF84] transition-all duration-200 hover:border-[#B5FF84] hover:-translate-y-0.5">
            100 SLASH PARENTS
          </span>
          <span className="px-3 py-1.5 border border-[#282828] bg-[#121214] transition-all duration-200 hover:border-[#B5FF84] hover:-translate-y-0.5">
            380+ ACTIONS
          </span>
          <span className="px-3 py-1.5 border border-[#282828] bg-[#121214] transition-all duration-200 hover:border-[#B5FF84] hover:-translate-y-0.5">
            78 ! PREFIX
          </span>
          <span className="px-3 py-1.5 border border-[#282828] bg-[#121214] transition-all duration-200 hover:border-[#B5FF84] hover:-translate-y-0.5">
            24/7 VOICE
          </span>
        </div>

        <div className="animate-hero-3 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Link
            href="#pricing"
            className="pixel-btn bg-[#B5FF84] hover:bg-[#ECECEC] text-black font-bold text-xs sm:text-sm uppercase px-7 py-4 border border-[#B5FF84] inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5"
          >
            <span>GET LIFETIME KEY</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </Link>
          <Link
            href="/commands"
            className="pixel-btn bg-[#171717] hover:border-[#B5FF84] text-[#ECECEC] hover:text-[#B5FF84] text-xs sm:text-sm uppercase px-7 py-4 border-2 border-[#282828] inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5"
          >
            <Terminal className="w-4 h-4 text-[#B5FF84]" />
            <span>EXPLORE COMMANDS</span>
          </Link>
          <Link
            href="/faq"
            className="pixel-btn inline-flex items-center gap-2 px-5 py-4 bg-[#171717] border border-[#282828] hover:border-[#B5FF84] text-xs uppercase text-[#ECECEC] hover:text-[#B5FF84] transition-all duration-200 hover:-translate-y-0.5"
          >
            <HelpCircle className="w-4 h-4 text-[#B5FF84]" />
            <span>FAQ</span>
          </Link>
        </div>

        {/* One-Click Copy /trial start Chip */}
        <div className="animate-hero-3 mt-5 flex justify-center">
          <button
            type="button"
            onClick={copyTrial}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#121214] border border-[#282828] hover:border-[#B5FF84] text-[10px] uppercase tracking-widest text-[#ECECEC]/75 hover:text-[#B5FF84] transition-all duration-200 cursor-pointer"
          >
            {copiedTrial ? (
              <>
                <Check className="w-3 h-3 text-[#B5FF84]" />
                <span className="text-[#B5FF84]">COPIED /TRIAL START</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-[#B5FF84]" />
                <span>TRY FREE: /TRIAL START</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="animate-hero-4 mt-12 sm:mt-16 overflow-hidden select-none text-center">
        <p className="font-pixel text-[clamp(2.2rem,9.5vw,8rem)] leading-none tracking-tight uppercase inline-flex justify-center flex-wrap">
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
