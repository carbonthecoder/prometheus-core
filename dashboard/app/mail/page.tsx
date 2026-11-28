import React from "react";
import Link from "next/link";
import { ArrowLeft, Inbox, Mail, ShieldAlert, Zap } from "lucide-react";
import { PixelNavbar } from "@/components/pixel-navbar";
import { PixelFooter } from "@/components/pixel-footer";

const CARD_HOVER =
  "transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B5FF84] hover:bg-[#1C1C1F]";

export default function MailBotPage() {
  return (
    <div className="min-h-screen pixel-grid-bg flex flex-col">
      <PixelNavbar />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="flex items-center justify-between gap-4 mb-6 text-[10px] sm:text-xs uppercase tracking-widest">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[#ECECEC]/70 hover:text-[#B5FF84] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>BACK TO PROMETHEUS</span>
          </Link>
          <span className="px-2.5 py-1 border border-[#282828] bg-[#121214] text-[#B5FF84]">
            COMPANION BOT &bull; HOSTED ON DISCLOUD
          </span>
        </div>

        <div className={`bg-[#171717] border-2 border-[#282828] p-6 sm:p-10 mb-8 ${CARD_HOVER}`}>
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-widest text-[#B5FF84] mb-3">
            <Mail className="w-4 h-4 text-[#B5FF84]" />
            <span>GMAIL TO DISCORD BRIDGE</span>
          </div>
          <h1 className="font-pixel text-2xl sm:text-4xl text-[#ECECEC] uppercase leading-snug mb-4">
            STOP OPENING GMAIL. READ EVERY EMAIL IN DISCORD.
          </h1>
          <p className="text-xs sm:text-sm text-[#ECECEC]/75 uppercase leading-relaxed max-w-3xl">
            CONNECT YOUR GMAIL ACCOUNT TO OUR DEDICATED LIGHTWEIGHT DISCORD BOT. EVERY NEW INBOX MESSAGE, OTP CODE, RECEIPT, AND SPAM ALERT LANDS IN CLEAN DISCORD CHANNELS AUTOMATICALLY.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className={`bg-[#171717] border border-[#282828] p-6 ${CARD_HOVER}`}>
            <Inbox className="w-6 h-6 text-[#B5FF84] mb-4" />
            <h2 className="font-pixel text-sm text-[#ECECEC] uppercase mb-2">#GMAIL-INBOX</h2>
            <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed">
              CLEAN EMBEDS FOR IMPORTANT MAILS, VERIFICATION CODES, AND WORK REPLIES WITHOUT AD CLUTTER.
            </p>
          </div>
          <div className={`bg-[#171717] border border-[#282828] p-6 ${CARD_HOVER}`}>
            <ShieldAlert className="w-6 h-6 text-[#B5FF84] mb-4" />
            <h2 className="font-pixel text-sm text-[#ECECEC] uppercase mb-2">#GMAIL-SPAM</h2>
            <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed">
              SEPARATES SPAM AND PROMOTIONS INTO THEIR OWN MUTED CHANNEL SO REAL ALERTS NEVER GET BURIED.
            </p>
          </div>
          <div className={`bg-[#171717] border border-[#282828] p-6 ${CARD_HOVER}`}>
            <Zap className="w-6 h-6 text-[#B5FF84] mb-4" />
            <h2 className="font-pixel text-sm text-[#ECECEC] uppercase mb-2">LIGHTWEIGHT &amp; FREE-HOSTED</h2>
            <p className="text-xs text-[#ECECEC]/75 uppercase leading-relaxed">
              DESIGNED TO RUN 24/7 ON DISCLOUD WITH ENCRYPTED CREDENTIALS AND INSTANT KEYWORD FILTERS.
            </p>
          </div>
        </div>

        <div className={`bg-[#121214] border border-[#282828] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${CARD_HOVER}`}>
          <p className="text-xs uppercase text-[#ECECEC]/80">
            WANT EARLY ACCESS WHEN THE GMAIL BRIDGE LAUNCHES? DROP YOUR HANDLE ON THE PROMETHEUS WAITLIST.
          </p>
          <Link
            href="/#waitlist"
            className="pixel-btn bg-[#B5FF84] hover:bg-[#ECECEC] text-black font-bold text-xs uppercase px-5 py-3 shrink-0 text-center transition-all duration-200"
          >
            REQUEST ACCESS
          </Link>
        </div>
      </main>

      <PixelFooter />
    </div>
  );
}
