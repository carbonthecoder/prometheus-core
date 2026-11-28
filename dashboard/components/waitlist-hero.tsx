"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Terminal, HelpCircle, ArrowRight, Check } from "lucide-react";

export function WaitlistHero() {
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = contact.trim();
    if (!clean) {
      setStatus("error");
      setFeedback("ENTER A DISCORD USERNAME OR EMAIL FIRST.");
      return;
    }

    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data?.error || "FAILED TO JOIN WAITLIST.");
        return;
      }
      setStatus("success");
      setFeedback("YOU ARE ON THE LIST. WE WILL PING AT LAUNCH.");
      setContact("");
    } catch {
      setStatus("error");
      setFeedback("NETWORK ERROR. TRY AGAIN.");
    }
  }

  return (
    <section
      id="waitlist"
      className="relative max-w-[1440px] mx-auto px-4 sm:px-8 pt-10 pb-12 sm:pt-16 sm:pb-16 border-b border-[#282828]"
    >
      {/* Left/Right decorative pixel corners */}
      <div className="hidden lg:block absolute top-8 left-8 w-3 h-3 bg-[#B5FF84]" />
      <div className="hidden lg:block absolute top-8 right-8 w-3 h-3 bg-[#B5FF84]/40" />

      <div className="max-w-3xl mx-auto text-center">
        {/* Display Headline */}
        <h1 className="font-pixel text-[#ECECEC] text-2xl sm:text-4xl md:text-5xl leading-[1.25] tracking-tight uppercase mb-4">
          REPLACE 8 BOTS WITH ONE.
        </h1>

        <p className="text-xs sm:text-sm text-[#ECECEC]/75 uppercase leading-relaxed max-w-2xl mx-auto mb-6">
          437 COMMANDS. ANTI-NUKE, 21-MODE LEADERBOARDS, 24/7 VC, TICKETS, AND ECONOMY IN ONE DARK-MODE BOT.
        </p>

        {/* Clean Feature Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[10px] uppercase tracking-widest text-[#ECECEC]/70 mb-7">
          <span className="px-2.5 py-1 border border-[#282828] bg-[#121214] text-[#B5FF84] transition-colors hover:border-[#B5FF84]">100 SLASH PARENTS</span>
          <span className="px-2.5 py-1 border border-[#282828] bg-[#121214] transition-colors hover:border-[#B5FF84]">359 ACTIONS</span>
          <span className="px-2.5 py-1 border border-[#282828] bg-[#121214] transition-colors hover:border-[#B5FF84]">78 ! PREFIX</span>
          <span className="px-2.5 py-1 border border-[#282828] bg-[#121214] transition-colors hover:border-[#B5FF84]">24/7 VOICE</span>
        </div>

        {/* Dual Primary CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-8">
          <Link
            href="#pricing"
            className="pixel-btn bg-[#B5FF84] hover:bg-[#ECECEC] text-black font-bold text-xs sm:text-sm uppercase px-6 py-3.5 border border-[#B5FF84] inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5"
          >
            <span>GET LIFETIME KEY</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </Link>
          <Link
            href="/commands"
            className="pixel-btn bg-[#171717] hover:border-[#B5FF84] text-[#ECECEC] hover:text-[#B5FF84] text-xs sm:text-sm uppercase px-6 py-3.5 border-2 border-[#282828] inline-flex items-center gap-2 transition-all duration-200 hover:-translate-y-0.5"
          >
            <Terminal className="w-4 h-4 text-[#B5FF84]" />
            <span>EXPLORE 437 COMMANDS</span>
          </Link>
        </div>

        {/* Quick Key Request / Early Access Box */}
        <div className="bg-[#171717] border-2 border-[#ECECEC] mint-hard-shadow p-6 sm:p-8 text-left relative transition-all duration-200 hover:border-[#B5FF84]">
          <div className="flex items-center justify-between text-[10px] tracking-widest uppercase text-[#ECECEC]/50 mb-3">
            <span className="text-[#B5FF84]">INSTANT TRIAL OR KEY</span>
            <span>ALL IN DISCORD &bull; ZERO DASHBOARD BLOAT</span>
          </div>

          <h2 className="font-pixel text-lg sm:text-2xl text-[#ECECEC] mb-2 uppercase">
            REQUEST A LICENSE OR 7-DAY TRIAL
          </h2>
          <p className="text-xs sm:text-sm text-[#ECECEC]/75 uppercase leading-relaxed mb-5">
            RUN <span className="text-[#B5FF84]">/TRIAL START</span> INSIDE DISCORD FOR 7 DAYS FREE, OR DROP YOUR HANDLE BELOW FOR A LIFETIME SERVER KEY.
          </p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              placeholder="DISCORD USERNAME OR EMAIL"
              aria-label="Discord username or email"
              className="flex-1 bg-[#101012] border border-[#282828] focus:border-[#B5FF84] focus:outline-none px-4 py-3.5 text-xs sm:text-sm text-[#ECECEC] placeholder:text-[#ECECEC]/35 uppercase"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="pixel-btn bg-[#B5FF84] hover:bg-[#ECECEC] disabled:opacity-60 text-black font-bold text-xs sm:text-sm uppercase px-6 py-3.5 border border-[#B5FF84] flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              {status === "success" ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>ADDED</span>
                </>
              ) : (
                <>
                  <span>
                    {status === "loading" ? "SENDING..." : "JOIN WAITLIST"}
                  </span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>

          {feedback && (
            <p
              className={`mt-3 text-[11px] uppercase tracking-wider ${
                status === "error" ? "text-red-400" : "text-[#B5FF84]"
              }`}
            >
              {feedback}
            </p>
          )}
        </div>

        {/* Replacing X / Discord icons with Commands & FAQ links */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Link
            href="/commands"
            className="pixel-btn inline-flex items-center gap-2.5 px-4 py-2.5 bg-[#171717] border border-[#282828] hover:border-[#B5FF84] text-xs uppercase text-[#ECECEC] hover:text-[#B5FF84]"
          >
            <Terminal className="w-4 h-4 text-[#B5FF84]" />
            <span>COMMANDS (437)</span>
          </Link>
          <Link
            href="/faq"
            className="pixel-btn inline-flex items-center gap-2.5 px-4 py-2.5 bg-[#171717] border border-[#282828] hover:border-[#B5FF84] text-xs uppercase text-[#ECECEC] hover:text-[#B5FF84]"
          >
            <HelpCircle className="w-4 h-4 text-[#6544BA]" />
            <span>FAQ</span>
          </Link>
        </div>
      </div>

      {/* Giant Outlined Background Wordmark matching template bottom accent */}
      <div
        className="mt-14 sm:mt-20 overflow-hidden select-none pointer-events-none text-center"
        aria-hidden="true"
      >
        <p className="font-pixel text-[clamp(2.2rem,9.5vw,8rem)] leading-none tracking-tight text-transparent [-webkit-text-stroke:1px_#282828] uppercase">
          PROMETHEUS
        </p>
      </div>
    </section>
  );
}
