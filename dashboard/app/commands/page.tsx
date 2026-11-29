"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Search, Terminal, X } from "lucide-react";
import { PixelNavbar } from "@/components/pixel-navbar";
import { PixelFooter } from "@/components/pixel-footer";
import { COMMANDS, type CommandEntry } from "@/lib/commands-data";

export type { CommandEntry };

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
  "PREFIX (!)",
] as const;

export default function CommandsPage() {
  const [selectedModule, setSelectedModule] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [activeCmd, setActiveCmd] = useState<CommandEntry | null>(null);
  const [copied, setCopied] = useState(false);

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

  function copyCommand(text: string) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="min-h-screen pixel-grid-bg flex flex-col">
      <PixelNavbar />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 text-[10px] sm:text-xs uppercase tracking-widest">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#ECECEC]/70 hover:text-[#B5FF84] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO HOME</span>
          </Link>
          <span className="text-[#B5FF84]">
            {filtered.length} / {COMMANDS.length} COMMANDS
          </span>
        </div>

        <h1 className="font-pixel text-[#ECECEC] text-2xl sm:text-5xl xl:text-6xl leading-[1.3] tracking-tight uppercase mb-8 select-none">
          ALL {COMMANDS.length}
          <br />
          <span className="flex flex-wrap justify-between gap-x-8">
            <span>PROMETHEUS</span>
            <span>COMMANDS</span>
          </span>
        </h1>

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
                  className={`px-3 py-2 text-[10px] sm:text-xs uppercase tracking-wider border cursor-pointer transition-all duration-200 ${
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

        {filtered.length === 0 ? (
          <div className="bg-[#171717] border-2 border-[#282828] p-8 sm:p-12 text-center max-w-2xl">
            <Terminal className="w-8 h-8 text-[#B5FF84] mx-auto mb-4" />
            <h2 className="font-pixel text-base sm:text-lg text-[#ECECEC] uppercase mb-2">
              NO COMMANDS MATCHED &ldquo;{query}&rdquo;
            </h2>
            <p className="text-xs text-[#ECECEC]/65 uppercase">
              TRY CLEARING YOUR SEARCH OR PICKING ANOTHER MODULE TAB.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((cmd) => (
              <button
                key={cmd.name}
                type="button"
                onClick={() => {
                  setCopied(false);
                  setActiveCmd(cmd);
                }}
                className="text-left bg-[#171717] border border-[#282828] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B5FF84] hover:bg-[#1C1C1F] hover:shadow-[0_6px_20px_rgba(181,255,132,0.08)] p-5 space-y-3 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-pixel text-xs sm:text-sm text-[#B5FF84] break-all">
                    {cmd.name}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 border border-[#282828] text-[#ECECEC]/60 uppercase shrink-0">
                    {cmd.module}
                  </span>
                </div>
                <p className="text-xs text-[#ECECEC]/80 uppercase leading-relaxed">
                  {cmd.description}
                </p>
                <div className="text-[11px] bg-[#101012] border border-[#282828] px-3 py-2 text-[#ECECEC]/90 break-all">
                  {cmd.syntax}
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {/* Command Detail Preview Modal */}
      {activeCmd && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveCmd(null)}
        >
          <div
            className="w-full max-w-lg bg-[#171717] border-2 border-[#B5FF84] p-6 sm:p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-[#B5FF84] mb-1">
                  {activeCmd.module} &bull; {activeCmd.permission}
                </p>
                <h2 className="font-pixel text-lg sm:text-xl text-[#ECECEC] break-all">
                  {activeCmd.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveCmd(null)}
                className="p-2 border border-[#282828] text-[#ECECEC]/70 hover:text-[#B5FF84] hover:border-[#B5FF84] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#ECECEC]/85 uppercase leading-relaxed">
              {activeCmd.description}
            </p>

            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-widest text-[#ECECEC]/50">
                USAGE SYNTAX
              </p>
              <div className="flex items-center justify-between gap-2 bg-[#101012] border border-[#282828] px-3 py-2.5">
                <code className="text-xs text-[#B5FF84] break-all">
                  {activeCmd.syntax}
                </code>
                <button
                  type="button"
                  onClick={() => copyCommand(activeCmd.name)}
                  className="px-2.5 py-1.5 bg-[#171717] border border-[#282828] hover:border-[#B5FF84] text-[10px] uppercase text-[#ECECEC] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#B5FF84]" />
                      <span>COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>COPY</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="bg-[#2B2D31] border-l-4 border-[#B5FF84] p-4 space-y-1">
              <p className="text-[10px] uppercase tracking-widest text-[#B5FF84]">
                DISCORD RESPONSE PREVIEW
              </p>
              <p className="text-xs text-[#ECECEC]/85">
                {activeCmd.responsePreview} — Sapphire dark-mode embed with black badge icon.
              </p>
            </div>
          </div>
        </div>
      )}

      <PixelFooter />
    </div>
  );
}
