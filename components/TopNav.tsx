"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import SearchBar from "./SearchBar";
import { ThemeToggle } from "./ClientBits";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/bible", label: "Bible" },
  { href: "/sermons", label: "Sermons" },
  { href: "/reading-plan", label: "Reading Plan" },
];

export default function TopNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-20 border-b border-canvas-border bg-canvas/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-1.5"
          aria-label="EveryVerse.online home"
        >
          <span className="font-display text-lg uppercase tracking-wide text-ink">
            EveryVerse
          </span>
          <span className="text-xs text-slate-500">.online</span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Main">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium ${
                isActive(link.href)
                  ? "text-accent"
                  : "text-slate-700 hover:text-ink"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <a
            href="https://baptistfoundations.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-green-700 hover:text-green-800"
          >
            Foundations
          </a>
          <InstallApp />
        </nav>

        <div className="ml-auto hidden lg:block">
          <SearchBar />
        </div>
        <div className="ml-auto lg:ml-0">
          <ThemeToggle />
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg text-slate-600 hover:bg-canvas-panel hover:text-ink lg:hidden"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            className="h-6 w-6"
            aria-hidden="true"
          >
            {menuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-canvas-border px-4 py-4 lg:hidden">
          <div className="mb-3">
            <SearchBar />
          </div>
          <nav className="flex flex-col" aria-label="Mobile">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-[52px] items-center rounded-lg px-3 text-base font-medium ${
                  isActive(link.href)
                    ? "bg-canvas-panel text-accent"
                    : "text-slate-700 hover:bg-canvas-panel hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <a
              href="https://baptistfoundations.com"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[52px] items-center rounded-lg px-3 text-base font-medium text-green-700 hover:bg-canvas-panel"
            >
              Foundations
            </a>
            <InstallApp />
          </nav>
        </div>
      )}
    </header>
  );
}
import InstallApp from "./InstallApp";
