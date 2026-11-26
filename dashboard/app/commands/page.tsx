"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Search, Terminal } from "lucide-react";
import { PixelNavbar } from "@/components/pixel-navbar";
import { PixelFooter } from "@/components/pixel-footer";

export interface CommandEntry {
  name: string;
  module: string;
  syntax: string;
  description: string;
  permission: string;
  responsePreview: string;
}

const MODULES = [
  "ALL",
  "SECURITY",
  "MODERATION",
  "AUTOMATION",
  "TICKETS",
  "VOICE & MUSIC",
  "LEVELING",
  "ECONOMY",
  "UTILITIES",
] as const;

/**
 * Populate this array as Prometheus commands are finalized.
 * All module filter tabs and search automatically bind to this list.
 */
const COMMANDS: CommandEntry[] = [];

export default function CommandsPage() {
  const [selectedModule, setSelectedModule] = useState<string>("ALL");
  const [query, setQuery] = useState("");

  const filtered = COMMANDS.filter((cmd) => {
    const matchesModule =
      selectedModule === "ALL" || cmd.module === selectedModule;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      cmd.name.toLowerCase().includes(q) ||
      cmd.description.toLowerCase().includes(q);
    return matchesModule && matchesQuery;
  });

  return (
    <div className="min-h-screen pixel-grid-bg flex flex-col">
      <PixelNavbar />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-14 sm:py-20">
        {/* Top Meta Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10 text-[10px] sm:text-xs uppercase tracking-widest">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#ECECEC]/70 hover:text-[#B5FF84] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO HOME</span>
          </Link>
          <span className="text-[#B5FF84]">
            [ 8 CORE MODULES &bull; 200+ SLASH COMMANDS ]
          </span>
        </div>

        {/* Staggered Display Header */}
        <h1 className="font-pixel text-[#ECECEC] text-2xl sm:text-5xl xl:text-6xl leading-[1.3] tracking-tight uppercase mb-12 select-none">
          ALL 200+
          <br />
          <span className="flex flex-wrap justify-between gap-x-8">
            <span>SLASH</span>
            <span>COMMANDS</span>
          </span>
        </h1>

        {/* Search & Module Filter Bar (Pre-wired for Commands Array) */}
        <div className="space-y-4 mb-10">
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 text-[#ECECEC]/40 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="SEARCH COMMANDS..."
              aria-label="Search commands"
              className="w-full bg-[#101012] border border-[#282828] focus:border-[#B5FF84] focus:outline-none pl-11 pr-4 py-3 text-xs sm:text-sm text-[#ECECEC] placeholder:text-[#ECECEC]/35 uppercase"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {MODULES.map((mod) => {
              const active = selectedModule === mod;
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setSelectedModule(mod)}
                  className={`pixel-btn px-3 py-2 text-[10px] sm:text-xs uppercase tracking-wider border cursor-pointer ${
                    active
                      ? "bg-[#B5FF84] text-black border-[#B5FF84] font-bold"
                      : "bg-[#171717] text-[#ECECEC]/75 border-[#282828] hover:border-[#B5FF84] hover:text-[#B5FF84]"
                  }`}
                >
                  {mod}
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty Construction State OR Populated Commands Grid */}
        {filtered.length === 0 ? (
          <div className="bg-[#171717] border-2 border-[#282828] violet-hard-shadow p-8 sm:p-14 text-center max-w-3xl">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-[#B5FF84] text-black mb-6">
              <Terminal className="w-6 h-6" />
            </div>

            <p className="text-[11px] uppercase tracking-widest text-[#B5FF84] mb-3">
              [ STATUS // IN CONSTRUCTION ]
            </p>

            <h2 className="font-pixel text-lg sm:text-2xl text-[#ECECEC] uppercase leading-relaxed mb-4">
              COMMAND LIST DROPPING SOON
            </h2>

            <p className="text-xs sm:text-sm text-[#ECECEC]/70 uppercase leading-relaxed max-w-xl mx-auto mb-8">
              WE ARE FINALIZING ALL 200+ SLASH COMMANDS, SUBCOMMANDS, AND LIVE
              DISCORD EMBED RESPONSES ACROSS ALL 8 CORE MODULES. CHECK BACK SOON
              OR JOIN THE WAITLIST TO BE NOTIFIED FIRST.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/#waitlist"
                className="pixel-btn px-6 py-3 bg-[#B5FF84] hover:bg-[#ECECEC] text-black text-xs font-bold uppercase border border-[#B5FF84]"
              >
                JOIN WAITLIST &rarr;
              </Link>
              <Link
                href="/faq"
                className="pixel-btn px-6 py-3 bg-[#171717] hover:border-[#B5FF84] text-[#ECECEC] hover:text-[#B5FF84] text-xs uppercase border border-[#282828]"
              >
                READ FAQ
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((cmd) => (
              <div
                key={cmd.name}
                className="bg-[#171717] border border-[#282828] hover:border-[#B5FF84] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-pixel text-sm text-[#B5FF84]">
                    /{cmd.name}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 border border-[#282828] text-[#ECECEC]/60 uppercase">
                    {cmd.module}
                  </span>
                </div>
                <p className="text-xs text-[#ECECEC]/80 uppercase">
                  {cmd.description}
                </p>
                <div className="text-[11px] bg-[#101012] border border-[#282828] px-3 py-2 text-[#ECECEC]/90">
                  {cmd.syntax}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <PixelFooter />
    </div>
  );
}
