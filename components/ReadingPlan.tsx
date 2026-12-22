"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BOOKS, slugifyBook } from "@/lib/bible-data";
import { CHAPTER_COUNTS } from "@/lib/home-data";

const PROGRESS_KEY = "everyverse:reading-plan";

interface PlanChapter {
  id: string;
  book: string;
  bookSlug: string;
  chapter: number;
  label: string;
}

const ALL_CHAPTERS: PlanChapter[] = BOOKS.flatMap((book, bookIndex) =>
  Array.from({ length: CHAPTER_COUNTS[bookIndex] ?? 0 }, (_, i) => ({
    id: `${slugifyBook(book)}-${i + 1}`,
    book,
    bookSlug: slugifyBook(book),
    chapter: i + 1,
    label: `${book} ${i + 1}`,
  }))
);

function todaysIndex(date: Date): number {
  const epochDay = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
  );
  return ((epochDay % ALL_CHAPTERS.length) + ALL_CHAPTERS.length) %
    ALL_CHAPTERS.length;
}

export default function ReadingPlan() {
  const [done, setDone] = useState<Set<string>>(new Set());
  const [todayIdx, setTodayIdx] = useState<number>();

  useEffect(() => {
    setTodayIdx(todaysIndex(new Date()));
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      if (raw) setDone(new Set(JSON.parse(raw) as string[]));
    } catch {
      // Ignore unavailable/corrupted storage.
    }
  }, []);

  const toggle = (id: string) => {
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        window.localStorage.setItem(PROGRESS_KEY, JSON.stringify([...next]));
      } catch {
        // Progress simply won't persist.
      }
      return next;
    });
  };

  const today =
    todayIdx !== undefined ? ALL_CHAPTERS[todayIdx] : undefined;
  const upcoming = useMemo(() => {
    if (todayIdx === undefined) return [];
    return Array.from({ length: 7 }, (_, i) =>
      ALL_CHAPTERS[(todayIdx + i) % ALL_CHAPTERS.length]
    );
  }, [todayIdx]);
  const percent = Math.round((done.size / ALL_CHAPTERS.length) * 100);

  const chapterRow = (entry: PlanChapter) => (
    <li
      key={entry.id}
      className="flex items-center gap-3 border-b border-canvas-border py-2 last:border-0"
    >
      <input
        type="checkbox"
        checked={done.has(entry.id)}
        onChange={() => toggle(entry.id)}
        aria-label={`Mark ${entry.label} as read`}
        className="h-5 w-5 shrink-0 accent-[#5b4bc4]"
      />
      <Link
        href={`/chapter/${entry.bookSlug}/${entry.chapter}`}
        className={`inline-flex min-h-[44px] items-center text-sm font-medium hover:text-accent ${
          done.has(entry.id) ? "text-ink-faint line-through" : "text-ink"
        }`}
      >
        {entry.label}
      </Link>
    </li>
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-gold">
        Reading Plan
      </p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
        Genesis to Revelation
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        One chapter a day through all {ALL_CHAPTERS.length} chapters of the
        Bible. Your check-offs are saved on this device.
      </p>

      <section className="mt-8 rounded-xl border border-canvas-border bg-canvas-panel p-6 shadow-sm">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gold">
          Today’s Chapter
        </h2>
        {today ? (
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <p className="font-serif text-2xl font-semibold text-ink">
              {today.label}
            </p>
            <Link
              href={`/chapter/${today.bookSlug}/${today.chapter}`}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-hover"
            >
              Read now
            </Link>
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={done.has(today.id)}
                onChange={() => toggle(today.id)}
                className="h-5 w-5 accent-[#5b4bc4]"
              />
              Mark as read
            </label>
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">Loading…</p>
        )}
        <div className="mt-6">
          <div className="flex justify-between text-xs font-medium text-ink-muted">
            <span>
              {done.size} of {ALL_CHAPTERS.length} chapters read
            </span>
            <span>{percent}%</span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-canvas-border"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-canvas-border bg-canvas-panel p-6 shadow-sm">
        <h2 className="font-serif text-xl font-semibold text-ink">
          This Week
        </h2>
        <ul className="mt-2">{upcoming.map(chapterRow)}</ul>
      </section>

      <section className="mt-8">
        <h2 className="font-serif text-xl font-semibold text-ink">
          Whole Bible Checklist
        </h2>
        <div className="mt-4 space-y-3">
          {BOOKS.map((book, bookIndex) => {
            const chapters = ALL_CHAPTERS.filter((c) => c.book === book);
            const readCount = chapters.filter((c) => done.has(c.id)).length;
            return (
              <details
                key={book}
                className="rounded-xl border border-canvas-border bg-canvas-panel px-5 py-3 shadow-sm"
              >
                <summary className="flex min-h-[44px] cursor-pointer items-center justify-between text-sm font-semibold text-ink">
                  <span>{book}</span>
                  <span className="text-xs font-medium text-ink-muted">
                    {readCount}/{CHAPTER_COUNTS[bookIndex]} read
                  </span>
                </summary>
                <ul>{chapters.map(chapterRow)}</ul>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
