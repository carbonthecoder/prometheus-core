"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function PixelNavbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { label: "MODULES", href: "/#modules" },
    { label: "PRICING", href: "/#pricing" },
    { label: "COMMANDS", href: "/commands" },
    { label: "MAIL BOT", href: "/mail" },
    { label: "FAQ", href: "/faq" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
        scrolled
          ? "bg-[#141416]/75 backdrop-blur-md border-[#B5FF84]/30 shadow-[0_6px_28px_rgba(0,0,0,0.45)]"
          : "bg-[#141416]/95 backdrop-blur-sm border-[#282828]"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex flex-col group focus:outline-none">
          <span className="font-pixel text-xs sm:text-sm tracking-tight text-[#ECECEC] group-hover:text-[#B5FF84] transition-colors">
            PROMETHEUS
          </span>
          <span className="hidden sm:block text-[9px] tracking-[0.22em] text-[#ECECEC]/45 uppercase">
            ALL-IN-ONE DISCORD SYSTEM
          </span>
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
                    : "bg-[#171717]/90 text-[#ECECEC]/85 border-[#282828] hover:border-[#B5FF84] hover:text-[#B5FF84] hover:-translate-y-0.5"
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
