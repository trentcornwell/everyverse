"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import SearchBar from "./SearchBar";

const LINKS = [
  { href: "/", label: "Home", icon: "⌂", match: (p: string) => p === "/" },
  { href: "/bible", label: "Bible", icon: "📖", match: (p: string) => p.startsWith("/bible") || p.startsWith("/chapter") },
  { href: "/sermons", label: "Sermons", icon: "🎙", match: (p: string) => p.startsWith("/sermons") },
  { href: "/reading-plan", label: "Plan", icon: "✓", match: (p: string) => p.startsWith("/reading-plan") },
];

export default function MobileBottomNav() {
  const pathname = usePathname() || "/";
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => { setSearchOpen(false); }, [pathname]);
  const item = "flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[13px] font-medium leading-tight";
  return (
    <>
      {searchOpen && (
        <div className="fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-40 border-t border-canvas-border bg-canvas px-4 py-4 shadow-lg md:hidden">
          <p className="mb-2 text-base font-semibold text-ink">Jump to a passage</p>
          <SearchBar />
          <Link href="/sermons" className="mt-2 flex min-h-[48px] items-center text-base font-medium text-accent">Search sermons by passage, topic, or date →</Link>
          <InstallApp variant="bar" />
        </div>
      )}
      <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-canvas-border bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} aria-current={l.match(pathname) ? "page" : undefined} className={`${item} ${l.match(pathname) ? "text-accent" : "text-ink-muted"}`}>
            <span aria-hidden className="text-lg leading-none">{l.icon}</span>{l.label}
          </Link>
        ))}
        <button type="button" aria-expanded={searchOpen} onClick={() => setSearchOpen((v) => !v)} className={`${item} ${searchOpen ? "text-accent" : "text-ink-muted"}`}>
          <span aria-hidden className="text-lg leading-none">⌕</span>Search
        </button>
      </nav>
    </>
  );
}}
import InstallApp from "./InstallApp";
