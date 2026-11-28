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
    <header className="sticky top-0 z-40 w-full bg-[#141416]/95 backdrop-blur-md border-b border-[#282828]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 group focus:outline-none"
        >
          <span className="h-8 w-8 bg-[#B5FF84] text-black flex items-center justify-center font-pixel text-xs border border-black transition-all duration-200 group-hover:bg-[#ECECEC] group-hover:-translate-y-0.5">
            P
          </span>
          <div className="flex flex-col">
            <span className="font-pixel text-xs sm:text-sm tracking-tight text-[#ECECEC] group-hover:text-[#B5FF84] transition-colors">
              PROMETHEUS
            </span>
            <span className="hidden sm:block text-[9px] tracking-[0.2em] text-[#ECECEC]/45 uppercase">
              ALL-IN-ONE DISCORD SYSTEM
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          {navItems.map((item) => {
            const active =
              (item.href === "/commands" && pathname === "/commands") ||
              (item.href === "/mail" && pathname === "/mail") ||
              (item.href === "/faq" && pathname === "/faq");
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`px-2.5 sm:px-3.5 py-2 text-[10px] sm:text-xs tracking-wider uppercase border transition-all duration-200 ${
                  active
                    ? "bg-[#B5FF84] text-black border-[#B5FF84] font-bold"
                    : "bg-[#171717] text-[#ECECEC]/85 border-[#282828] hover:border-[#B5FF84] hover:text-[#B5FF84] hover:-translate-y-0.5"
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
