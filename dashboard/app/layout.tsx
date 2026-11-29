import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PROMETHEUS — Private All-Rounder Discord Bot",
  description:
    "200+ slash commands across 8 core modules. Private Discord bot in development. One-time purchase for lifetime access.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Martian+Mono:wght@300;400;500;600;700&family=Press+Start+2P&family=Titan+One&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#171717] text-[#ECECEC] font-mono antialiased selection:bg-[#B5FF84] selection:text-black overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
