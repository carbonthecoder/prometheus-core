"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Mail, Shield, Zap } from "lucide-react";

const PREVIEW_TABS = [
  {
    id: "antinuke",
    label: "ANTI-NUKE",
    badge: "0.4S KILL-SWITCH",
    title: "Security Threat Neutralized",
    lines: [
      "Actor: @rogue_mod (954250474763198494)",
      "Trigger: AuditLogEvent #12 · Burst Rate Triggered (3/10s)",
      "Action: All editable roles stripped + Perpetrator banned",
      "Reversal: Unauthorized webhook deleted automatically",
    ],
    accent: "#EF4444",
  },
  {
    id: "leaderboard",
    label: "21 LEADERBOARDS",
    badge: "LIVE VC + CHAT",
    title: "Most VC Hours — Spooky nights",
    lines: [
      "#1  @karthik  —  42h 18m  (x4 Hyper Active)",
      "#2  @spooky   —  31h 05m  (x3 Super Active)",
      "#3  @ayaa     —  19h 44m  (x2 Active Chatter)",
      "Switch: Level · Messages · Money · Invites · Boosters · Staff",
    ],
    accent: "#B5FF84",
  },
  {
    id: "voice",
    label: "24/7 VC + MUSIC",
    badge: "AUTO-REJOIN",
    title: "24/7 Mode Enabled",
    lines: [
      "Channel: #lounge-vc (Locked 24/7)",
      "Engine: OggOpus Low-Latency Audio + Auto-Rejoin on Restart",
      "Voice Master: Lock · Hide · Limit · Permit · Claim",
      "Prefix: !play · !247 · !vc lock · !lyrics · !queue",
    ],
    accent: "#B5FF84",
  },
  {
    id: "tickets",
    label: "TICKET TRANSCRIPTS",
    badge: "HTML EXPORT",
    title: "Support Desk · #ticket-0482",
    lines: [
      "Claimed By: @staff_lead · Priority: HIGH",
      "Controls: /ticket add · /ticket pin · /ticket alert · /ticket unclaim",
      "Export: Full dark-mode HTML transcript attached on close",
      "Protection: Blacklist & max-open-tickets per user enforced",
    ],
    accent: "#B5FF84",
  },
] as const;

const COMPARISON_ROWS = [
  { feature: "0.4s Anti-Nuke + Role Strip + Quarantine", prom: "INCLUDED", others: "$10/MO EXTRA" },
  { feature: "Voice XP & 21-Mode VC/Chat Leaderboards", prom: "INCLUDED", others: "$12/MO (STATBOT/MEE6)" },
  { feature: "Multilingual Badwords + Anti-NSFW + Media Locks", prom: "INCLUDED (ON BY DEFAULT)", others: "PAID / PARTIAL" },
  { feature: "24/7 Voice Stay + Filters + Join-to-Create VC", prom: "INCLUDED", others: "$5/MO (PATREON)" },
  { feature: "Booster Custom Roles + Sticky Roles + Vanity Roles", prom: "INCLUDED", others: "$8/MO (BLEED/CARL)" },
  { feature: "Unlimited HTML Ticket Transcripts", prom: "INCLUDED", others: "$8/MO (TICKET TOOL)" },
];

const DEFAULT_SHIELDS = [
  "MULTILINGUAL BADWORDS (EN/ES/HI/FR/DE/PT/RU/AR)",
  "ANTI-NSFW & NUDE FILENAME BLOCKER",
  "ANTI-HOIST NICKNAME CLEANER",
  "ANTI-INVITE & ANTI-SPAM TIMEOUT",
  "QUARANTINE REJOIN ENFORCEMENT",
  "0.4S AUDIT-LOG BURST ANTI-NUKE",
  "21-MODE LIVE VC & CHAT TRACKING",
];

const CARD_HOVER =
  "transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B5FF84] hover:bg-[#1C1C1F]";

export function WowSections() {
  const [tab, setTab] = useState<(typeof PREVIEW_TABS)[number]["id"]>("antinuke");
  const activePreview = PREVIEW_TABS.find((t) => t.id === tab) || PREVIEW_TABS[0];

  return (
    <div className="divide-y divide-[#282828]">
      {/* 1. SEE IT IN DISCORD INTERACTIVE PREVIEW */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#B5FF84] mb-2">
              SAPPHIRE DARK-MODE UI
            </p>
            <h2 className="font-pixel text-2xl sm:text-3xl text-[#ECECEC] uppercase">
              SEE IT IN DISCORD.
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {PREVIEW_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-2 text-[10px] sm:text-xs uppercase border cursor-pointer transition-all duration-200 ${
                  tab === t.id
                    ? "bg-[#B5FF84] text-black border-[#B5FF84] font-bold"
                    : "bg-[#171717] text-[#ECECEC] border-[#282828] hover:border-[#B5FF84] hover:-translate-y-0.5"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className={`bg-[#121214] border-2 border-[#282828] p-5 sm:p-7 ${CARD_HOVER}`}>
          <div className="bg-[#2B2D31] border-l-4 p-5 sm:p-6" style={{ borderColor: activePreview.accent }}>
            <div className="flex items-center justify-between gap-4 mb-3">
              <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 bg-[#171717] text-[#B5FF84] border border-[#282828]">
                PROMETHEUS &bull; {activePreview.badge}
              </span>
              <span className="text-[10px] text-[#ECECEC]/40 uppercase">DISCORD PREVIEW</span>
            </div>
            <h3 className="font-pixel text-sm sm:text-base text-[#ECECEC] mb-3 uppercase">
              {activePreview.title}
            </h3>
            <div className="space-y-1.5 text-xs sm:text-sm text-[#ECECEC]/85">
              {activePreview.lines.map((line) => (
                <p key={line} className="leading-relaxed">
                  &bull; {line}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 0.4s ANTI-NUKE + DEFAULT SHIELDS + X2-X4 CHAT REWARDS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <div className={`bg-[#171717] border border-[#282828] p-6 ${CARD_HOVER}`}>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#B5FF84] mb-2">
                <Shield className="w-4 h-4" />
                <span>0.4S ANTI-NUKE KILL-SWITCH</span>
              </div>
              <h3 className="font-pixel text-base sm:text-lg text-[#ECECEC] uppercase mb-4">
                WHAT HAPPENS WHEN A ROGUE ADMIN SNAPS
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`bg-[#101012] border border-[#282828] p-4 ${CARD_HOVER}`}>
                  <p className="font-pixel text-xs text-[#B5FF84] mb-1.5">0.0S</p>
                  <p className="text-xs text-[#ECECEC]/80 uppercase leading-relaxed">
                    ROGUE MOD DELETES A CHANNEL, ROLE, OR CREATES A WEBHOOK.
                  </p>
                </div>
                <div className={`bg-[#101012] border border-[#282828] p-4 ${CARD_HOVER}`}>
                  <p className="font-pixel text-xs text-[#B5FF84] mb-1.5">0.2S</p>
                  <p className="text-xs text-[#ECECEC]/80 uppercase leading-relaxed">
                    AUDIT-LOG ENGINE FLAGS UNPERMITTED ACTOR &amp; STRIPS ALL ROLES.
                  </p>
                </div>
                <div className={`bg-[#101012] border border-[#282828] p-4 ${CARD_HOVER}`}>
                  <p className="font-pixel text-xs text-[#B5FF84] mb-1.5">0.4S</p>
                  <p className="text-xs text-[#ECECEC]/80 uppercase leading-relaxed">
                    ACTOR BANNED/QUARANTINED &amp; ROGUE BOTS/WEBHOOKS WIPED.
                  </p>
                </div>
              </div>
            </div>

            <div className={`bg-[#171717] border border-[#282828] p-6 ${CARD_HOVER}`}>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#B5FF84] mb-2">
                <Zap className="w-4 h-4" />
                <span>DYNAMIC CHAT MULTIPLIER</span>
              </div>
              <h3 className="font-pixel text-base sm:text-lg text-[#ECECEC] uppercase mb-3">
                X2 &rarr; X3 &rarr; X4 ACTIVE CHAT REWARDS
              </h3>
              <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed mb-4">
                ACTIVE MEMBERS EARN AUTOMATIC XP &amp; COIN DROPS AS THEY CHAT MORE OR HOLD DAILY STREAKS:
              </p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className={`bg-[#101012] border border-[#282828] p-3 ${CARD_HOVER}`}>
                  <p className="font-pixel text-base text-[#B5FF84]">X2</p>
                  <p className="text-[10px] text-[#ECECEC]/70 uppercase mt-1">15+ MSGS / 3D STREAK</p>
                </div>
                <div className={`bg-[#101012] border border-[#282828] p-3 ${CARD_HOVER}`}>
                  <p className="font-pixel text-base text-[#B5FF84]">X3</p>
                  <p className="text-[10px] text-[#ECECEC]/70 uppercase mt-1">50+ MSGS / 7D STREAK</p>
                </div>
                <div className={`bg-[#101012] border border-[#B5FF84]/60 p-3 ${CARD_HOVER}`}>
                  <p className="font-pixel text-base text-[#B5FF84]">X4</p>
                  <p className="text-[10px] text-[#ECECEC]/70 uppercase mt-1">120+ MSGS / 14D STREAK</p>
                </div>
              </div>
            </div>
          </div>

          <div className={`lg:col-span-5 bg-[#121214] border border-[#282828] p-6 flex flex-col justify-between ${CARD_HOVER}`}>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#B5FF84] mb-2">
                ON BY DEFAULT &bull; ZERO SETUP
              </p>
              <h3 className="font-pixel text-base sm:text-lg text-[#ECECEC] uppercase mb-4">
                7 SHIELDS ACTIVE THE SECOND YOU JOIN
              </h3>
              <ul className="space-y-2.5">
                {DEFAULT_SHIELDS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs uppercase text-[#ECECEC]/85">
                    <Check className="w-4 h-4 text-[#B5FF84] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-5 pt-4 border-t border-[#282828] text-[10px] uppercase tracking-widest text-[#ECECEC]/50">
              CUSTOMIZE BYPASSES &amp; MEDIA CHANNELS ANYTIME WITH /AUTOMOD
            </p>
          </div>
        </div>
      </section>

      {/* 3. ONE BOT VS. 5 SUBSCRIPTIONS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#B5FF84] mb-2">
          NO PAYWALLS ON BASICS
        </p>
        <h2 className="font-pixel text-2xl sm:text-3xl text-[#ECECEC] uppercase mb-6">
          ONE BOT VS. 5 SUBSCRIPTIONS.
        </h2>

        <div className="border border-[#282828] bg-[#171717] overflow-x-auto transition-all duration-200 hover:border-[#B5FF84]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#282828] bg-[#121214] text-[10px] uppercase tracking-widest text-[#ECECEC]/60">
                <th className="p-4">FEATURE</th>
                <th className="p-4 text-[#B5FF84]">PROMETHEUS</th>
                <th className="p-4">CARL / MEE6 / STATBOT / TICKET TOOL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#282828] text-xs uppercase">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="transition-colors hover:bg-[#1D1D1F]">
                  <td className="p-4 text-[#ECECEC]">{row.feature}</td>
                  <td className="p-4 text-[#B5FF84] font-bold">{row.prom}</td>
                  <td className="p-4 text-[#ECECEC]/50">{row.others}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. DO YOU HATE CHECKING GMAIL? COMPANION BOT HOOK */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-12">
        <div className={`bg-[#121214] border-2 border-[#282828] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${CARD_HOVER}`}>
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#B5FF84] mb-2">
              <Mail className="w-4 h-4 text-[#B5FF84]" />
              <span>COMPANION PROJECT &bull; GMAIL TO DISCORD</span>
            </div>
            <h2 className="font-pixel text-xl sm:text-2xl text-[#ECECEC] uppercase mb-2">
              DO YOU HATE CHECKING GMAIL?
            </h2>
            <p className="text-xs sm:text-sm text-[#ECECEC]/75 uppercase leading-relaxed max-w-2xl">
              ROUTE YOUR GMAIL INBOX, SPAM, AND OTP ALERTS STRAIGHT INTO PRIVATE DISCORD CHANNELS. NEVER OPEN A MAIL TAB AGAIN.
            </p>
          </div>
          <Link
            href="/mail"
            className="pixel-btn bg-[#B5FF84] hover:bg-[#ECECEC] text-black font-bold text-xs sm:text-sm uppercase px-6 py-3.5 border border-[#B5FF84] inline-flex items-center justify-center gap-2 shrink-0 transition-all duration-200 hover:-translate-y-0.5"
          >
            <span>SEE THE MAIL BOT</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 5. PRICING SECTION */}
      <section id="pricing" className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#B5FF84] mb-2">
            ZERO RECURRING FEES
          </p>
          <h2 className="font-pixel text-2xl sm:text-4xl text-[#ECECEC] uppercase mb-3">
            PAY ONCE. OWN IT FOREVER.
          </h2>
          <p className="text-xs sm:text-sm text-[#ECECEC]/70 uppercase">
            TRY EVERY SINGLE ONE OF THE 437 COMMANDS FOR 7 DAYS FREE. NO CARD REQUIRED.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`bg-[#171717] border border-[#282828] p-6 sm:p-7 flex flex-col justify-between ${CARD_HOVER}`}>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#ECECEC]/50 mb-2">TRIAL</p>
              <h3 className="font-pixel text-lg text-[#ECECEC] uppercase mb-2">7-DAY FULL TRIAL</h3>
              <p className="font-pixel text-3xl text-[#B5FF84] mb-5">$0</p>
              <ul className="space-y-2 text-xs uppercase text-[#ECECEC]/80">
                <li>&bull; ALL 437 COMMANDS UNLOCKED</li>
                <li>&bull; RUN /TRIAL START IN DISCORD</li>
                <li>&bull; NO CREDIT CARD REQUIRED</li>
                <li>&bull; ZERO FEATURE LOCKS</li>
              </ul>
            </div>
            <Link
              href="/commands"
              className="mt-6 pixel-btn block text-center bg-[#121214] border border-[#282828] hover:border-[#B5FF84] text-[#ECECEC] hover:text-[#B5FF84] text-xs uppercase py-3 transition-all duration-200"
            >
              TRY /TRIAL START
            </Link>
          </div>

          <div className={`bg-[#171717] border-2 border-[#B5FF84] mint-hard-shadow p-6 sm:p-7 flex flex-col justify-between relative ${CARD_HOVER}`}>
            <div>
              <span className="inline-block text-[10px] uppercase tracking-widest px-2 py-0.5 bg-[#B5FF84] text-black font-bold mb-3">
                MOST POPULAR
              </span>
              <h3 className="font-pixel text-lg text-[#ECECEC] uppercase mb-2">LIFETIME SERVER KEY</h3>
              <p className="font-pixel text-3xl text-[#B5FF84] mb-5">$15 <span className="text-xs text-[#ECECEC]/50">ONE-TIME</span></p>
              <ul className="space-y-2 text-xs uppercase text-[#ECECEC]/85">
                <li>&bull; PERMANENT 1-SERVER UNLOCK</li>
                <li>&bull; TRANSFERABLE ANYTIME (/LICENSE TRANSFER)</li>
                <li>&bull; ALL 437+ COMMANDS &amp; UPDATES</li>
                <li>&bull; ZERO MONTHLY FEES FOREVER</li>
              </ul>
            </div>
            <a
              href="#waitlist"
              className="mt-6 pixel-btn block text-center bg-[#B5FF84] hover:bg-[#ECECEC] text-black font-bold text-xs uppercase py-3 border border-[#B5FF84] transition-all duration-200"
            >
              CLAIM LIFETIME KEY
            </a>
          </div>

          <div className={`bg-[#171717] border border-[#282828] p-6 sm:p-7 flex flex-col justify-between ${CARD_HOVER}`}>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#B5FF84] mb-2">NETWORK PACK</p>
              <h3 className="font-pixel text-lg text-[#ECECEC] uppercase mb-2">3 LIFETIME KEYS</h3>
              <p className="font-pixel text-3xl text-[#ECECEC] mb-5">$35 <span className="text-xs text-[#ECECEC]/50">ONE-TIME</span></p>
              <ul className="space-y-2 text-xs uppercase text-[#ECECEC]/80">
                <li>&bull; 3 SEPARATE LIFETIME SERVER KEYS</li>
                <li>&bull; MAIN + COMMUNITY + STAFF SERVERS</li>
                <li>&bull; FULL KEY TRANSFER SUPPORT</li>
                <li>&bull; PRIORITY SUPPORT SERVER ROLE</li>
              </ul>
            </div>
            <a
              href="#waitlist"
              className="mt-6 pixel-btn block text-center bg-[#121214] border border-[#282828] hover:border-[#B5FF84] text-[#ECECEC] hover:text-[#B5FF84] text-xs uppercase py-3 transition-all duration-200"
            >
              GET 3-KEY PACK
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
