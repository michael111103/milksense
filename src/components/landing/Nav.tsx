"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand";

export function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`sticky top-0 z-40 transition-all duration-300 ${solid ? "border-b border-ink/[0.07] bg-milk/80 backdrop-blur-xl" : "border-b border-transparent"}`}>
      <div className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between gap-4 px-5">
        <Logo />
        <nav className="hidden items-center gap-8 text-[15px] text-ink-soft md:flex">
          <a href="#hasil" className="transition-colors hover:text-ink">Contoh hasil</a>
          <a href="#cara" className="transition-colors hover:text-ink">Cara kerja</a>
          <a href="#paket" className="transition-colors hover:text-ink">Paket</a>
          <a href="#faq" className="transition-colors hover:text-ink">FAQ</a>
        </nav>
        <Link href="/cek" className="glass-teal relative inline-flex h-10 items-center overflow-hidden rounded-full px-5 text-[14.5px] font-medium text-white">
          <span className="shine" aria-hidden />
          <span className="relative hidden sm:inline">Mulai Milk Check</span>
          <span className="relative sm:hidden">Mulai</span>
        </Link>
      </div>
    </header>
  );
}

export function Arrow({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`arrow ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 10h11M11 5.5 15.5 10 11 14.5" />
    </svg>
  );
}
