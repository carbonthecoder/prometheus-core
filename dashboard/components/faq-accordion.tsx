"use client";

import React, { useState } from "react";
import { PixelChevron } from "./pixel-icons";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "(01)",
    question: "WHAT IS PROMETHEUS?",
    answer:
      "PROMETHEUS IS A PRIVATE ALL-ROUNDER DISCORD BOT BUILT TO REPLACE MULTIPLE PAID BOTS AT ONCE—COVERING SECURITY, MODERATION, VOICE & MUSIC, LEVELING, TICKETS, ECONOMY, GIVEAWAYS, AND OWNER UTILITIES.",
  },
  {
    id: "(02)",
    question: "IS IT REALLY A ONE-TIME PURCHASE?",
    answer:
      "YES. YOU PAY ONCE AND GET LIFETIME ACCESS TO EVERY SINGLE COMMAND AND ALL 8 CORE MODULES. THERE ARE NO MONTHLY SUBSCRIPTIONS, NO VIP TIERS, AND NO LOCKED FEATURES.",
  },
  {
    id: "(03)",
    question: "WHEN DOES PROMETHEUS LAUNCH?",
    answer:
      "THE BOT IS CURRENTLY UNDER ACTIVE CONSTRUCTION SO EVERY COMMAND AND MODULE SHIPS STABLE ON DAY ONE. DROP YOUR DISCORD USERNAME OR EMAIL IN THE WAITLIST TO GET PINGED THE MOMENT ACCESS OPENS.",
  },
  {
    id: "(04)",
    question: "WHY IS THERE NO WEB DASHBOARD?",
    answer:
      "EVERY FEATURE CONFIGURES CLEANLY INSIDE DISCORD USING NATIVE SLASH COMMANDS, INTERACTIVE BUTTONS, DROPDOWNS, AND POPUP MODALS. ZERO BROWSER LOGINS, ZERO OAUTH HEADACHES, AND ZERO EXTERNAL DEPENDENCIES.",
  },
  {
    id: "(05)",
    question: "HOW MANY COMMANDS ARE INCLUDED?",
    answer:
      "PROMETHEUS TARGETS 200+ SLASH COMMANDS AND SUBCOMMANDS ACROSS 8 CORE MODULES. EVERY NEW COMMAND ADDED AFTER LAUNCH IS INCLUDED AUTOMATICALLY IN YOUR LIFETIME ACCESS.",
  },
  {
    id: "(06)",
    question: "WHAT TYPES OF SERVERS CAN USE IT?",
    answer:
      "ANY SERVER TYPE—PUBLIC COMMUNITIES, GAMING HUBS, SHOPS AND SUPPORT DESKS, CREATOR CLUBS, CHILL VOICE HANGOUTS, AND PRIVATE FRIEND GROUPS.",
  },
  {
    id: "(07)",
    question: "HOW DO I RESERVE AN EARLY SPOT?",
    answer:
      "ENTER YOUR DISCORD USERNAME OR EMAIL IN THE WAITLIST FORM ON THE HOMEPAGE. EARLY WAITLIST MEMBERS GET FIRST NOTIFICATION BEFORE PUBLIC ACCESS OPENS.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number>(1);

  return (
    <section
      id="faq"
      className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 sm:py-24"
    >
      {/* Top 3-column micro metadata matching Image 1 */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-10 text-[10px] sm:text-xs uppercase tracking-wider">
        <div className="md:col-span-5 text-[#B5FF84]">FAQS</div>
        <div className="md:col-span-3 text-[#ECECEC]/75">
          JUST GETTING STARTED
          <br />
          &amp; FEELING OVERWHELMED?
        </div>
        <div className="md:col-span-4 text-[#ECECEC]/75">
          WE GOT YOU COVERED.
          <br />
          READ EVERYTHING ABOUT LIFETIME ACCESS BELOW.
        </div>
      </div>

      {/* Exact Staggered Two-Line Display Header matching Image 1 */}
      <h2 className="font-pixel text-[#ECECEC] text-2xl sm:text-5xl xl:text-6xl leading-[1.3] tracking-tight uppercase mb-14 select-none">
        FREQUENTLY
        <br />
        <span className="flex flex-wrap justify-between gap-x-8">
          <span>ASKED</span>
          <span>QUESTIONS</span>
        </span>
      </h2>

      {/* Accordion Rows matching Image 1 */}
      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.id}
              className={`border transition-colors ${
                isOpen
                  ? "bg-[#B5FF84] text-black border-[#B5FF84] mint-hard-shadow"
                  : "bg-[#1B1B1D] text-[#ECECEC] border-[#282828] hover:border-[#B5FF84]/60"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="w-full px-5 sm:px-8 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className="text-xs sm:text-sm md:text-base font-medium uppercase tracking-wide flex-1">
                  {item.question}
                </span>

                <span
                  className={`text-[11px] font-mono shrink-0 mr-4 sm:mr-10 ${
                    isOpen ? "text-black/60" : "text-[#ECECEC]/40"
                  }`}
                >
                  {item.id}
                </span>

                <PixelChevron
                  direction={isOpen ? "up" : "down"}
                  className={`w-4 h-3 ${isOpen ? "text-black" : "text-[#ECECEC]"}`}
                />
              </button>

              {isOpen && (
                <div className="px-5 sm:px-8 pb-7 pt-1">
                  <p className="text-[11px] sm:text-xs leading-relaxed uppercase max-w-2xl text-black/85">
                    {item.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
