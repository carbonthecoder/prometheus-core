"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function PixelNavbar() {
  const pathname = usePathname();

  const navItems = [
    { label: "MODULES", href: "/#modules" },
    { label: "PRICING", href: "/#pricing" },
    { label: "COMMANDS", href: "/commands" },
    { label: "MAIL BOT", href: "/mail" },
    { label: "FAQ", href: "/faq" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#171717]/95 border-b border-[#282828]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
        >
          <span className="h-7 w-7 bg-[#B5FF84] text-black flex items-center justify-center font-pixel text-[10px] border border-black group-hover:bg-[#ECECEC] transition-colors">
            P
          </span>
          <span className="font-pixel text-xs sm:text-sm tracking-tight text-[#ECECEC] group-hover:text-[#B5FF84] transition-colors">
            PROMETHEUS
          </span>
          <span className="hidden md:inline-block text-[10px] px-2 py-0.5 border border-[#282828] bg-[#1F1F1F] text-[#B5FF84] uppercase tracking-wider">
            LIVE &bull; 437 CMDS
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const active =
              (item.href === "/commands" && pathname === "/commands") ||
              (item.href === "/faq" && pathname === "/faq");
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`pixel-btn px-2.5 sm:px-3.5 py-1.5 text-[10px] sm:text-xs tracking-wider uppercase border ${
                  active
                    ? "bg-[#B5FF84] text-black border-[#B5FF84] font-bold"
                    : "bg-[#171717] text-[#ECECEC] border-[#282828] hover:border-[#B5FF84] hover:text-[#B5FF84]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
