"use client";

import { useEffect, useState } from "react";
import { LAST_READ_KEY } from "@/components/HomeCards";

// Records the last Bible chapter viewed, for Continue Reading.
export function ChapterTracker({
  bookSlug,
  bookName,
  chapter,
}: {
  bookSlug: string;
  bookName: string;
  chapter: number;
}) {
  useEffect(() => {
    try {
      window.localStorage.setItem(
        LAST_READ_KEY,
        JSON.stringify({ bookSlug, bookName, chapter })
      );
    } catch {
      // Storage unavailable; Continue Reading just won't update.
    }
  }, [bookSlug, bookName, chapter]);
  return null;
}

export function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");
  useEffect(() => {
    setUrl(window.location.href);
  }, []);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const buttonClass =
    "inline-flex min-h-[44px] items-center rounded-lg border border-canvas-border px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:text-accent";
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Share">
      <span className="text-sm font-semibold text-ink-muted">Share:</span>
      <button
        type="button"
        className={buttonClass}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? "Link copied" : "Copy link"}
      </button>
      <a
        className={buttonClass}
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noreferrer"
      >
        X
      </a>
      <a
        className={buttonClass}
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noreferrer"
      >
        Facebook
      </a>
      <a
        className={buttonClass}
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noreferrer"
      >
        WhatsApp
      </a>
      <a
        className={buttonClass}
        href={`mailto:?subject=${encodedTitle}&body=${encodedUrl}`}
      >
        Email
      </a>
    </div>
  );
}

export const THEME_KEY = "everyverse:theme";

export function ThemeToggle() {
  const [dark, setDark] = useState<boolean>();
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const next = !(dark ?? false);
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // Theme still applies for this visit.
    }
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark ?? false}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-canvas-border px-3 text-base text-ink transition hover:border-accent hover:text-accent"
    >
      <span aria-hidden="true">{dark ? "☀️" : "🌙"}</span>
      <span className="ml-1 hidden text-sm font-semibold sm:inline">
        {dark ? "Light" : "Dark"}
      </span>
    </button>
  );
}
