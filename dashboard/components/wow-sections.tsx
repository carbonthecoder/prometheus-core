"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Check, Copy, ExternalLink, Mail, Shield, X, Zap } from "lucide-react";

const PREVIEW_TABS = [
  {
    id: "antinuke",
    label: "ANTI-NUKE",
    badge: "0.4S KILL-SWITCH",
    title: "Security Threat Neutralized",
    lines: [
      "AuditLog Burst Detector: 3+ destructive actions in 10s triggers lock",
      "Countermeasure: Strips all editable roles + quarantines or bans actor",
      "Auto-Reversal: Unauthorized webhooks & bot additions removed",
      "Permits: Server owner, /antinuke whitelist, and /modpro permit",
    ],
    accent: "#EF4444",
  },
  {
    id: "leaderboard",
    label: "21 LEADERBOARDS",
    badge: "LIVE VC + CHAT",
    title: "21-Mode Server Leaderboards",
    lines: [
      "Voice: All-Time VC Hours, 7-Day VC, Active Mic Time, Streaming Hours",
      "Chat: All-Time Messages, 7-Day Messages, Today, Chat Streaks, Media",
      "Economy & Social: Net Worth, Invites, Rep, Daily Streaks, Boosters, Staff",
      "Multipliers: x2 (15+ msgs) -> x3 (50+ msgs) -> x4 (120+ msgs)",
    ],
    accent: "#B5FF84",
  },
  {
    id: "voice",
    label: "24/7 VC + MUSIC",
    badge: "AUTO-REJOIN",
    title: "24/7 Voice & Music Engine",
    lines: [
      "Command: /247 action:Join [channel] — auto-rejoins after VPS restarts",
      "Audio: OggOpus low-latency playback, filters, lyrics & playlists",
      "Voice Master: Lock, Hide, Rename, Limit, Permit, Claim",
      "Shortcuts: !play, !247, !vc lock, !lyrics, !queue",
    ],
    accent: "#B5FF84",
  },
  {
    id: "tickets",
    label: "TICKET TRANSCRIPTS",
    badge: "HTML EXPORT",
    title: "Support Desk & Transcripts",
    lines: [
      "Workflow: /ticket setup, claim, unclaim, priority, pin & staff alerts",
      "Controls: /ticket add, /ticket remove, /ticket rename, /ticket blacklist",
      "Export: Full dark-mode HTML transcript attached on close",
      "Shortcuts: !tclaim, !trename, !tclose",
    ],
    accent: "#B5FF84",
  },
] as const;

const COMPARISON_ROWS = [
  { feature: "0.4s Anti-Nuke + Role Strip + Quarantine", prom: "INCLUDED", others: "$10/MO EXTRA" },
  { feature: "Voice XP & 21-Mode VC/Chat Leaderboards", prom: "INCLUDED", others: "$12/MO (STATBOT/MEE6)" },
  { feature: "Multilingual Badwords + Anti-NSFW + Media Locks", prom: "INCLUDED", others: "PAID / PARTIAL" },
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

const COMPETITOR_BOTS = [
  { id: "mee6", label: "MEE6", monthly: 11.95 },
  { id: "dyno", label: "DYNO", monthly: 4.99 },
  { id: "carl", label: "CARL-BOT", monthly: 4.99 },
  { id: "statbot", label: "STATBOT", monthly: 12 },
  { id: "ticket", label: "TICKET TOOL", monthly: 8 },
  { id: "arcane", label: "ARCANE", monthly: 5 },
  { id: "probot", label: "PROBOT", monthly: 5 },
  { id: "bleed", label: "BLEED", monthly: 8 },
];

function BotSvgBadge({ id }: { id: string }) {
  return (
    <img
      src={`/bots/${id}.png`}
      alt={id}
      width={18}
      height={18}
      className="w-[18px] h-[18px] rounded-[4px] object-cover shrink-0"
    />
  );
}

const CARD_HOVER =
  "transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B5FF84] hover:bg-[#1C1C1F]";

export function WowSections() {
  const [tab, setTab] = useState<(typeof PREVIEW_TABS)[number]["id"]>("antinuke");
  const [selectedBots, setSelectedBots] = useState<string[]>(["mee6", "statbot", "ticket"]);
  const [status, setStatus] = useState({
    online: true,
    guilds: 2,
    totalCommands: 437,
    latencyMs: 22,
    devGuild: {
      name: "prometheus development",
      memberCount: 0,
      onlineCount: 0,
      rolesCount: 0,
      channelsCount: 0,
    },
  });
  const [checkoutPlan, setCheckoutPlan] = useState<{ name: string; price: string; url?: string } | null>(null);
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [contact, setContact] = useState("");
  const [reqStatus, setReqStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [reqFeedback, setReqFeedback] = useState("");

  async function handleLicenseSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = contact.trim();
    if (!clean) {
      setReqStatus("error");
      setReqFeedback("ENTER A DISCORD USERNAME OR EMAIL FIRST.");
      return;
    }
    setReqStatus("loading");
    setReqFeedback("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReqStatus("error");
        setReqFeedback(data?.error || "FAILED TO SUBMIT REQUEST.");
        return;
      }
      setReqStatus("success");
      setReqFeedback("REQUEST RECEIVED. WE WILL PING YOU ON DISCORD.");
      setContact("");
    } catch {
      setReqStatus("error");
      setReqFeedback("NETWORK ERROR. TRY AGAIN.");
    }
  }

  useEffect(() => {
    fetch("/api/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.totalCommands) setStatus(d);
      })
      .catch(() => {});
  }, []);

  const activePreview = PREVIEW_TABS.find((t) => t.id === tab) || PREVIEW_TABS[0];
  const monthlySpend = COMPETITOR_BOTS.filter((b) => selectedBots.includes(b.id)).reduce((s, b) => s + b.monthly, 0);
  const yearlySavings = Math.max(0, Math.round(monthlySpend * 12 - 24));

  function toggleBot(id: string) {
    setSelectedBots((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleBuy(name: string, price: string, envUrl?: string) {
    if (envUrl) {
      window.open(envUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setCopiedOrder(false);
    setCheckoutPlan({ name, price });
  }

  return (
    <div className="divide-y divide-[#282828]">
      {/* LIVE TELEMETRY BAR */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6">
        <div className="bg-[#121214] border border-[#282828] px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-xs uppercase">
          <div className="flex items-center gap-2.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#B5FF84] animate-pulse" />
            <span className="text-[#ECECEC] font-bold">
              {status.online ? "BOT ONLINE" : "RECONNECTING"}
            </span>
            <span className="text-[#ECECEC]/40">&bull;</span>
            <span className="text-[#B5FF84]">{status.latencyMs}MS GATEWAY</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[#ECECEC]/75">
            <span>ACTIVE SERVERS: <strong className="text-[#ECECEC]">{status.guilds}</strong></span>
            <span>COMMANDS: <strong className="text-[#B5FF84]">{status.totalCommands}</strong></span>
            <span>UPTIME: <strong className="text-[#ECECEC]">24/7 VPS</strong></span>
          </div>
        </div>
      </section>

      {/* 1. SEE IT IN DISCORD INTERACTIVE PREVIEW */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#B5FF84] mb-2">
              PROMETHEUS DARK-MODE UI &bull; LIVE FROM {status.devGuild.name.toUpperCase()}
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
            {status.devGuild.memberCount > 0 && (
              <div className="mt-4 pt-3 border-t border-[#ECECEC]/10 flex flex-wrap gap-4 text-[10px] uppercase tracking-widest text-[#B5FF84]">
                <span>SERVER: {status.devGuild.name}</span>
                <span>MEMBERS: {status.devGuild.memberCount}</span>
                <span>ONLINE: {status.devGuild.onlineCount}</span>
                <span>CHANNELS: {status.devGuild.channelsCount}</span>
                <span>ROLES: {status.devGuild.rolesCount}</span>
              </div>
            )}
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

      {/* 3. REASONS TO USE PROMETHEUS + SAVINGS CALCULATOR + ONE BOT VS 5 SUBSCRIPTIONS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-8">
        <div>
          <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#B5FF84] mb-2">
            WHY SERVER OWNERS SWITCH
          </p>
          <h2 className="font-pixel text-2xl sm:text-3xl text-[#ECECEC] uppercase mb-6">
            REASONS YOU SHOULD USE PROMETHEUS.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className={`bg-[#171717] border border-[#282828] p-5 ${CARD_HOVER}`}>
              <p className="font-pixel text-xs text-[#B5FF84] mb-2">01</p>
              <h3 className="font-pixel text-sm text-[#ECECEC] uppercase mb-2">ONE BOT, ZERO CONFLICT</h3>
              <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed">
                REPLACES 8 SEPARATE BOTS SO PERMISSIONS, LOGS, AND 78 ! SHORTCUTS NEVER CLASH.
              </p>
            </div>
            <div className={`bg-[#171717] border border-[#282828] p-5 ${CARD_HOVER}`}>
              <p className="font-pixel text-xs text-[#B5FF84] mb-2">02</p>
              <h3 className="font-pixel text-sm text-[#ECECEC] uppercase mb-2">100% INSIDE DISCORD</h3>
              <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed">
                CONFIGURE EMBEDS, MEDIA LOCKS, STICKY ROLES, AND BACKUPS DIRECTLY IN DISCORD.
              </p>
            </div>
            <div className={`bg-[#171717] border border-[#282828] p-5 ${CARD_HOVER}`}>
              <p className="font-pixel text-xs text-[#B5FF84] mb-2">03</p>
              <h3 className="font-pixel text-sm text-[#ECECEC] uppercase mb-2">ACTIVE CHAT ENGINE</h3>
              <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed">
                X2–X4 CHAT REWARDS, 21 LIVE LEADERBOARDS, AND /247 VC KEEP MEMBERS ENGAGED.
              </p>
            </div>
            <div className={`bg-[#171717] border border-[#282828] p-5 ${CARD_HOVER}`}>
              <p className="font-pixel text-xs text-[#B5FF84] mb-2">04</p>
              <h3 className="font-pixel text-sm text-[#ECECEC] uppercase mb-2">PORTABLE LIFETIME KEY</h3>
              <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed">
                7-DAY FREE TRIAL FIRST, ONE-TIME $24 KEY, AND /LICENSE TRANSFER ANYTIME.
              </p>
            </div>
          </div>
        </div>

        <div className={`bg-[#171717] border border-[#282828] p-6 sm:p-8 ${CARD_HOVER}`}>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 flex-1">
              <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#B5FF84]">
                <Calculator className="w-4 h-4" />
                <span>YEARLY SAVINGS CALCULATOR</span>
              </div>
              <h2 className="font-pixel text-xl sm:text-2xl text-[#ECECEC] uppercase">
                HOW MUCH DO YOU WASTE ON BOT SUBSCRIPTIONS?
              </h2>
              <div className="flex flex-wrap gap-2 pt-1">
                {COMPETITOR_BOTS.map((bot) => {
                  const on = selectedBots.includes(bot.id);
                  return (
                    <button
                      key={bot.id}
                      type="button"
                      onClick={() => toggleBot(bot.id)}
                      className={`px-3 py-2 text-[11px] uppercase border cursor-pointer transition-all duration-200 inline-flex items-center gap-2 ${
                        on
                          ? "bg-[#B5FF84] text-black border-[#B5FF84] font-bold"
                          : "bg-[#101012] text-[#ECECEC]/75 border-[#282828] hover:border-[#B5FF84]"
                      }`}
                    >
                      <BotSvgBadge id={bot.id} />
                      <span>{bot.label} (${bot.monthly}/MO)</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#101012] border-2 border-[#B5FF84] p-5 sm:p-6 min-w-[260px] text-center">
              <p className="text-[10px] uppercase tracking-widest text-[#ECECEC]/60 mb-1">
                FIRST-YEAR SAVINGS VS $24 KEY
              </p>
              <p className="font-pixel text-3xl text-[#B5FF84]">
                ${yearlySavings}
              </p>
              <p className="text-[11px] text-[#ECECEC]/70 uppercase mt-2">
                CURRENTLY PAYING ${monthlySpend.toFixed(0)}/MO &bull; ${Math.round(monthlySpend * 12)}/YR
              </p>
            </div>
          </div>
        </div>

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

      {/* 4. 60-SECOND SETUP SPEEDRUN + GMAIL BOT HOOK */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-12 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`bg-[#171717] border border-[#282828] p-5 ${CARD_HOVER}`}>
            <p className="font-pixel text-xs text-[#B5FF84] mb-2">STEP 01</p>
            <h3 className="font-pixel text-sm text-[#ECECEC] uppercase mb-2">INVITE PROMETHEUS</h3>
            <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed">
              ADD THE BOT WITH ADMINISTRATOR PERMISSIONS SO ANTI-NUKE &amp; ROLE STRIP WORK INSTANTLY.
            </p>
          </div>
          <div className={`bg-[#171717] border border-[#282828] p-5 ${CARD_HOVER}`}>
            <p className="font-pixel text-xs text-[#B5FF84] mb-2">STEP 02</p>
            <h3 className="font-pixel text-sm text-[#ECECEC] uppercase mb-2">RUN /TRIAL START</h3>
            <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed">
              UNLOCKS ALL 437 COMMANDS FOR 7 DAYS FREE. 7 SECURITY SHIELDS ARE ALREADY ON BY DEFAULT.
            </p>
          </div>
          <div className={`bg-[#171717] border border-[#282828] p-5 ${CARD_HOVER}`}>
            <p className="font-pixel text-xs text-[#B5FF84] mb-2">STEP 03</p>
            <h3 className="font-pixel text-sm text-[#ECECEC] uppercase mb-2">OPTIONAL TUNING</h3>
            <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed">
              SET /LEVEL SETUP, /TICKET SETUP, OR /AUTOMOD MEDIACHANNEL IN UNDER 60 SECONDS.
            </p>
          </div>
        </div>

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

      {/* 5. PRICING SECTION (PRO BUSINESS LADDER) */}
      <section id="pricing" className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#B5FF84] mb-2">
            ZERO RECURRING FEES
          </p>
          <h2 className="font-pixel text-2xl sm:text-4xl text-[#ECECEC] uppercase mb-3">
            PAY ONCE. OWN IT FOREVER.
          </h2>
          <p className="text-xs sm:text-sm text-[#ECECEC]/70 uppercase">
            FOUNDER LAUNCH PRICING. TRY ALL 437 COMMANDS FOR 7 DAYS FREE FIRST.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className={`bg-[#171717] border border-[#282828] p-6 sm:p-7 flex flex-col justify-between ${CARD_HOVER}`}>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-amber-400 mb-2">TRIAL &bull; PAUSED</p>
              <h3 className="font-pixel text-lg text-[#ECECEC] uppercase mb-2">7-DAY TRIAL</h3>
              <p className="font-pixel text-3xl text-[#ECECEC]/60 mb-5">$0</p>
              <ul className="space-y-2 text-xs uppercase text-[#ECECEC]/75">
                <li>&bull; CURRENTLY PAUSED BY OWNER</li>
                <li>&bull; INVITE BOT TO PREVIEW SERVER</li>
                <li>&bull; COMMANDS UNLOCK ON /ACTIVATE</li>
                <li>&bull; RE-OPENS PERIODICALLY</li>
              </ul>
            </div>
            <a
              href="https://discord.com/oauth2/authorize?client_id=1532437892318892144&permissions=8&scope=bot%20applications.commands"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 pixel-btn block text-center bg-[#121214] border border-[#282828] hover:border-[#B5FF84] text-[#ECECEC] hover:text-[#B5FF84] text-xs uppercase py-3 transition-all duration-200"
            >
              INVITE BOT
            </a>
          </div>

          <div className={`bg-[#171717] border-2 border-[#B5FF84] mint-hard-shadow p-6 sm:p-7 flex flex-col justify-between relative ${CARD_HOVER}`}>
            <div>
              <span className="inline-block text-[10px] uppercase tracking-widest px-2 py-0.5 bg-[#B5FF84] text-black font-bold mb-3">
                FOUNDER DEAL &bull; SAVE VS $49
              </span>
              <h3 className="font-pixel text-lg text-[#ECECEC] uppercase mb-2">LIFETIME SERVER KEY</h3>
              <div className="flex items-baseline gap-3 mb-5">
                <p className="font-pixel text-3xl text-[#B5FF84]">$24</p>
                <span className="text-xs text-[#ECECEC]/40 line-through">$49</span>
                <span className="text-[10px] text-[#ECECEC]/60 uppercase">ONE-TIME</span>
              </div>
              <ul className="space-y-2 text-xs uppercase text-[#ECECEC]/85">
                <li>&bull; PERMANENT 1-SERVER UNLOCK</li>
                <li>&bull; TRANSFERABLE ANYTIME (/LICENSE TRANSFER)</li>
                <li>&bull; ALL 437+ COMMANDS &amp; FUTURE UPDATES</li>
                <li>&bull; ZERO MONTHLY FEES FOREVER</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() =>
                handleBuy("LIFETIME SERVER KEY", "$24 ONE-TIME", process.env.NEXT_PUBLIC_CHECKOUT_SINGLE_URL)
              }
              className="mt-6 w-full pixel-btn block text-center bg-[#B5FF84] hover:bg-[#ECECEC] text-black font-bold text-xs uppercase py-3 border border-[#B5FF84] transition-all duration-200 cursor-pointer"
            >
              BUY LIFETIME KEY ($24)
            </button>
          </div>

          <div className={`bg-[#171717] border border-[#282828] p-6 sm:p-7 flex flex-col justify-between ${CARD_HOVER}`}>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#B5FF84] mb-2">NETWORK PACK &bull; SAVE $13</p>
              <h3 className="font-pixel text-lg text-[#ECECEC] uppercase mb-2">3 LIFETIME KEYS</h3>
              <div className="flex items-baseline gap-3 mb-5">
                <p className="font-pixel text-3xl text-[#ECECEC]">$59</p>
                <span className="text-xs text-[#ECECEC]/40 line-through">$72</span>
                <span className="text-[10px] text-[#ECECEC]/60 uppercase">ONE-TIME</span>
              </div>
              <ul className="space-y-2 text-xs uppercase text-[#ECECEC]/80">
                <li>&bull; 3 SEPARATE LIFETIME SERVER KEYS</li>
                <li>&bull; MAIN + COMMUNITY + STAFF SERVERS</li>
                <li>&bull; FULL KEY TRANSFER SUPPORT</li>
                <li>&bull; PRIORITY SUPPORT SERVER ROLE</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() =>
                handleBuy("NETWORK PACK (3 LIFETIME KEYS)", "$59 ONE-TIME", process.env.NEXT_PUBLIC_CHECKOUT_PACK_URL)
              }
              className="mt-6 w-full pixel-btn block text-center bg-[#121214] border border-[#282828] hover:border-[#B5FF84] text-[#ECECEC] hover:text-[#B5FF84] text-xs uppercase py-3 transition-all duration-200 cursor-pointer"
            >
              BUY 3-KEY PACK ($59)
            </button>
          </div>
        </div>

        {/* Moved Instant Trial / Key Request Box cleanly into Pricing */}
        <div
          id="waitlist"
          className={`mt-8 bg-[#171717] border-2 border-[#ECECEC] mint-hard-shadow p-6 sm:p-8 text-left ${CARD_HOVER}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-widest uppercase text-[#ECECEC]/50 mb-3">
            <span className="text-[#B5FF84]">INSTANT TRIAL OR KEY</span>
            <span>ALL IN DISCORD &bull; ZERO DASHBOARD BLOAT</span>
          </div>
          <h3 className="font-pixel text-base sm:text-xl text-[#ECECEC] mb-2 uppercase">
            REQUEST A LICENSE OR 7-DAY TRIAL
          </h3>
          <p className="text-xs sm:text-sm text-[#ECECEC]/75 uppercase leading-relaxed mb-5">
            RUN <span className="text-[#B5FF84]">/TRIAL START</span> INSIDE DISCORD FOR 7 DAYS FREE, OR DROP YOUR HANDLE BELOW FOR A LIFETIME SERVER KEY.
          </p>
          <form onSubmit={handleLicenseSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                if (reqStatus === "error") setReqStatus("idle");
              }}
              placeholder="DISCORD USERNAME OR EMAIL"
              aria-label="Discord username or email"
              className="flex-1 bg-[#101012] border border-[#282828] focus:border-[#B5FF84] focus:outline-none px-4 py-3.5 text-xs sm:text-sm text-[#ECECEC] placeholder:text-[#ECECEC]/35 uppercase"
            />
            <button
              type="submit"
              disabled={reqStatus === "loading"}
              className="pixel-btn bg-[#B5FF84] hover:bg-[#ECECEC] disabled:opacity-60 text-black font-bold text-xs sm:text-sm uppercase px-6 py-3.5 border border-[#B5FF84] flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all duration-200"
            >
              {reqStatus === "success" ? (
                <>
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>ADDED</span>
                </>
              ) : (
                <>
                  <span>{reqStatus === "loading" ? "SENDING..." : "REQUEST KEY"}</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </form>
          {reqFeedback && (
            <p className={`mt-3 text-[11px] uppercase tracking-wider ${reqStatus === "error" ? "text-red-400" : "text-[#B5FF84]"}`}>
              {reqFeedback}
            </p>
          )}
        </div>
      </section>

      {/* CHECKOUT / INSTANT TICKET MODAL */}
      {checkoutPlan && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCheckoutPlan(null)}
        >
          <div
            className="w-full max-w-md bg-[#171717] border-2 border-[#B5FF84] p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-[#B5FF84] mb-1">
                  INSTANT KEY ACTIVATION
                </p>
                <h3 className="font-pixel text-base sm:text-lg text-[#ECECEC] uppercase">
                  {checkoutPlan.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                className="p-2 border border-[#282828] text-[#ECECEC]/70 hover:text-[#B5FF84] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="font-pixel text-2xl text-[#B5FF84]">{checkoutPlan.price}</p>
            <p className="text-xs text-[#ECECEC]/80 uppercase leading-relaxed">
              OPEN A PURCHASE TICKET IN OUR DISCORD SUPPORT SERVER TO PAY VIA CRYPTO / UPI / CARD AND RECEIVE YOUR INSTANT <span className="text-[#B5FF84]">/ACTIVATE</span> KEY.
            </p>

            <div className="bg-[#101012] border border-[#282828] p-3 flex items-center justify-between gap-2">
              <code className="text-[11px] text-[#ECECEC]/85">
                ORDER: {checkoutPlan.name} ({checkoutPlan.price})
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(`ORDER: ${checkoutPlan.name} (${checkoutPlan.price})`).catch(() => {});
                  setCopiedOrder(true);
                }}
                className="px-2.5 py-1 bg-[#171717] border border-[#282828] hover:border-[#B5FF84] text-[10px] uppercase text-[#B5FF84] inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedOrder ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedOrder ? "COPIED" : "COPY"}</span>
              </button>
            </div>

            <a
              href="https://discord.gg/QnWNz2dKCE"
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn w-full bg-[#B5FF84] hover:bg-[#ECECEC] text-black font-bold text-xs uppercase py-3.5 flex items-center justify-center gap-2"
            >
              <span>OPEN DISCORD SUPPORT TICKET</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
