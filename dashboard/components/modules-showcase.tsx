"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PixelArrow } from "./pixel-icons";

interface ModuleSlide {
  num: string;
  title: string;
  desc: string;
}

const CORE_MODULES: ModuleSlide[] = [
  {
    num: "01",
    title: "SECURITY &\nANTI-NUKE",
    desc: "0.4S AUDIT-LOG BURST GUARDS, ROLE STRIPPING, QUARANTINE LOCKS, MULTILINGUAL BADWORDS, ANTI-NSFW, CHANNEL MEDIA RULES, ANTI-HOIST, AND ALT-AGE GATES.",
  },
  {
    num: "02",
    title: "DEEP\nMODERATION",
    desc: "FILTERED PURGES (BOTS, LINKS, IMAGES, USER), VOICE MOD (MUTE, DEAFEN, MOVE), CASE-TRACKED BANS, JAIL QUARANTINE, SNIPE & EDITSNIPE.",
  },
  {
    num: "03",
    title: "ONBOARDING &\nROLE MENUS",
    desc: "BOOSTER CUSTOM ROLES, STICKY ROLES ON REJOIN, VANITY STATUS ROLES, WELCOME EMBEDS, JOIN DMS, AUTO-ROLES, AND BUTTON/DROPDOWN ROLE PANELS.",
  },
  {
    num: "04",
    title: "TICKETS &\nSUPPORT DESK",
    desc: "MULTI-DEPARTMENT BUTTON AND DROPDOWN PANELS WITH CLAIM/UNCLAIM, STAFF ALERTS, PINNED NOTES, BLACKLISTS, AND FULL HTML TRANSCRIPT EXPORTS.",
  },
  {
    num: "05",
    title: "VOICE &\nMUSIC ROOMS",
    desc: "DEDICATED /247 VOICE STAY WITH AUTO-REJOIN, JOIN-TO-CREATE PRIVATE VCS, AUDIO FILTERS, LYRICS, PERSONAL PLAYLISTS, AND 78 FAST ! PREFIX SHORTCUTS.",
  },
  {
    num: "06",
    title: "LEVELING &\n21 LEADERBOARDS",
    desc: "LIVE VC HOURS, STREAMING & ACTIVE MIC STATS, X2-X4 ACTIVE CHAT REWARDS, TEXT/VOICE XP, TOP CHANNELS, BUMPERS, AND PERSONAL ACTIVITY CARDS.",
  },
  {
    num: "07",
    title: "ECONOMY &\nGIVEAWAYS",
    desc: "FULL SERVER ECONOMY WITH SHOPS, AUCTIONS, CLANS, ROLE-GATED GIVEAWAYS WITH REROLLS, AND X2-X4 CHAT COIN DROPS FOR ACTIVE MEMBERS.",
  },
  {
    num: "08",
    title: "AUTOMATION &\nBACKUPS",
    desc: "AUTO-THREAD, AUTO-DELETE CHANNELS, STICKY MESSAGES, SUGGESTION APPROVALS, JSON SERVER BACKUPS & ROLLBACKS, AND 25+ LOOKUP TOOLS.",
  },
  {
    num: "09",
    title: "78 PREFIX\nSHORTCUTS",
    desc: "INSTANT !PLAY, !247, !LB, !PURGE, !BAN, !MUTE, !QUARANTINE, !VC LOCK, AND !ACTIVITY SHORTCUTS ALONGSIDE ALL 359 SLASH ACTIONS.",
  },
  {
    num: "10",
    title: "MULTI-SERVER\nLICENSING",
    desc: "7-DAY FREE TRIAL VIA /TRIAL START, INSTANT /ACTIVATE KEYS, AND /LICENSE TRANSFER TO MOVE YOUR LIFETIME KEY ANYTIME.",
  },
];

export function ModulesShowcase() {
  const [index, setIndex] = useState(0);
  const current = CORE_MODULES[index];

  function prevSlide() {
    setIndex((i) => (i === 0 ? CORE_MODULES.length - 1 : i - 1));
  }

  function nextSlide() {
    setIndex((i) => (i === CORE_MODULES.length - 1 ? 0 : i + 1));
  }

  return (
    <section
      id="modules"
      className="relative max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-24 border-b border-[#282828]"
    >
      {/* Top Row matching Image 4 ("ABOUT US" | "WELCOME * * *" | Stepped Headline) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-14">
        <div className="lg:col-span-2">
          <span className="text-[11px] sm:text-xs uppercase tracking-widest text-[#B5FF84]">
            ABOUT US
          </span>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="text-[11px] sm:text-xs uppercase tracking-widest text-[#B5FF84]">
            WELCOME &nbsp; * &nbsp; * &nbsp; *
          </div>
          <p className="text-xs leading-relaxed text-[#ECECEC]/70 uppercase max-w-sm">
            BUILT FOR EVERY DISCORD SERVER TYPE—GAMING HUBS, COMMUNITIES,
            CREATORS, SHOPS, AND PRIVATE HANGOUTS. ONE PRIVATE LICENSE UNLOCKS
            ALL 8 CORE MODULES.
          </p>
        </div>

        <div className="lg:col-span-6 lg:text-right">
          <h2 className="font-pixel text-[#ECECEC] text-2xl sm:text-4xl xl:text-5xl leading-[1.35] tracking-tight uppercase">
            MORE
            <br />
            THAN JUST
            <br />
            A DISCORD
            <br />
            BOT
          </h2>
        </div>
      </div>

      {/* Bottom Row matching Image 4 (Left Mint 01/08 Slider | Right Dark Manifesto + Wanna See All Commands CTA) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
        {/* Interactive Mint Green Module Card */}
        <div className="lg:col-span-6">
          <div className="bg-[#B5FF84] text-black mint-hard-shadow p-6 sm:p-9 relative">
            {/* Top Number & Module Title */}
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-black/20">
              <span className="font-mono text-3xl sm:text-5xl font-medium tracking-tighter leading-none">
                {current.num}
              </span>
              <h3 className="text-sm sm:text-lg font-medium uppercase leading-snug text-right whitespace-pre-line">
                {current.title}
              </h3>
            </div>

            {/* Module Description + Right Indicator Dots */}
            <div className="py-7 flex items-start justify-between gap-6 min-h-[120px]">
              <p className="text-[11px] sm:text-xs leading-relaxed uppercase font-medium max-w-md">
                {current.desc}
              </p>
              <div className="flex flex-col gap-1.5 pt-1 shrink-0" aria-hidden="true">
                {CORE_MODULES.map((m, idx) => (
                  <button
                    key={m.num}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`Go to module ${m.num}`}
                    className={`w-1.5 h-1.5 border border-black cursor-pointer ${
                      idx === index ? "bg-black" : "bg-transparent"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Bottom Corner-Reticle Pixel Arrows & Counter */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous module"
                className="pixel-btn relative px-5 py-3 cursor-pointer group hover:bg-black/5"
              >
                {/* L-shaped reticle corners */}
                <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-black" />
                <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-black" />
                <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-black" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-black" />
                <PixelArrow direction="left" className="w-7 h-5 text-black" />
              </button>

              <span className="text-xs font-semibold tracking-widest">
                {current.num}/0{CORE_MODULES.length}
              </span>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next module"
                className="pixel-btn relative px-5 py-3 cursor-pointer group hover:bg-black/5"
              >
                <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-black" />
                <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-black" />
                <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-black" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-black" />
                <PixelArrow direction="right" className="w-7 h-5 text-black" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Manifesto Box + "Wanna see all commands?" Circled Arrow CTA */}
        <div className="lg:col-span-6 lg:pl-12 flex flex-col items-stretch lg:items-end gap-6">
          {/* Dark Pixel-Corner Manifesto Box matching Image 4 */}
          <div className="w-full max-w-md bg-[#121214] border border-[#282828] p-6 relative">
            <div className="absolute top-0 right-0 w-3 h-3 bg-[#282828]" />
            <div className="absolute bottom-0 left-0 w-3 h-3 bg-[#282828]" />
            <div className="absolute bottom-3 left-3 w-3 h-3 bg-[#1E1E22]" />

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <p className="text-xs sm:text-sm uppercase leading-relaxed text-[#ECECEC]">
                ONE-TIME
                <br />
                PURCHASE.
                <br />
                437 TOTAL
                <br />
                COMMANDS.
              </p>
              <p className="text-xs sm:text-sm uppercase leading-relaxed text-[#B5FF84] sm:text-right">
                LIFETIME ACCESS
                <br />
                ZERO TIERS
              </p>
            </div>
          </div>

          {/* Requested "Wanna see all commands?" clickable circled arrow */}
          <Link
            href="/commands"
            className="pixel-btn w-full max-w-md bg-[#171717] border-2 border-[#282828] hover:border-[#B5FF84] px-6 py-4 flex items-center justify-between gap-4 group"
          >
            <div>
              <p className="text-[10px] text-[#B5FF84] uppercase tracking-widest mb-1">
                437 COMMANDS &bull; 10 MODULES
              </p>
              <p className="text-xs sm:text-sm uppercase text-[#ECECEC] group-hover:text-[#B5FF84] transition-colors">
                WANNA SEE THE ALL COMMANDS?
              </p>
            </div>
            <span className="h-10 w-10 rounded-full border-2 border-[#B5FF84] bg-[#B5FF84]/10 group-hover:bg-[#B5FF84] text-[#B5FF84] group-hover:text-black flex items-center justify-center shrink-0 transition-colors">
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
