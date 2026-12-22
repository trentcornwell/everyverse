"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCountryOfWeek, getVerseOfDay } from "@/lib/home-data";

export const LAST_READ_KEY = "everyverse:last-read";

interface LastRead {
  bookSlug: string;
  bookName: string;
  chapter: number;
}

export function VerseOfDayCard() {
  const [verse, setVerse] = useState<ReturnType<typeof getVerseOfDay>>();
  useEffect(() => {
    setVerse(getVerseOfDay(new Date()));
  }, []);
  return (
    <section className="flex flex-col rounded-xl border border-canvas-border bg-canvas-panel p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-gold">
        Verse of the Day · KJV
      </p>
      {verse ? (
        <>
          <blockquote className="mt-3 flex-1 font-serif text-lg leading-relaxed text-ink">
            “{verse.text}”
          </blockquote>
          <p className="mt-3 text-sm font-semibold text-ink-muted">
            {verse.reference}
          </p>
          <Link
            href={`/chapter/${verse.bookSlug}/${verse.chapter}`}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-hover"
          >
            Read chapter
          </Link>
        </>
      ) : (
        <p className="mt-3 text-sm text-ink-muted">Loading today’s verse…</p>
      )}
    </section>
  );
}

export function ContinueReadingButton() {
  const [lastRead, setLastRead] = useState<LastRead>();
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LAST_READ_KEY);
      if (raw) setLastRead(JSON.parse(raw) as LastRead);
    } catch {
      // Private browsing or corrupted value: just hide the button.
    }
  }, []);
  if (!lastRead) return null;
  return (
    <Link
      href={`/chapter/${lastRead.bookSlug}/${lastRead.chapter}`}
      className="inline-flex min-h-[44px] items-center rounded-lg border border-canvas-border bg-canvas-panel px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition hover:border-accent hover:text-accent"
    >
      Continue Reading · {lastRead.bookName} {lastRead.chapter}
    </Link>
  );
}

export function CountryOfWeekCard() {
  const [country, setCountry] =
    useState<ReturnType<typeof getCountryOfWeek>>();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setCountry(getCountryOfWeek(new Date()));
    setReady(true);
  }, []);
  return (
    <section className="flex flex-col rounded-xl border border-canvas-border bg-canvas-panel p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-gold">
        Country of the Week
      </p>
      {!ready ? (
        <p className="mt-3 text-sm text-ink-muted">Loading this week’s country…</p>
      ) : country ? (
        <>
          <h3 className="mt-3 font-serif text-2xl font-semibold text-ink">
            <span aria-hidden="true">{country.flag}</span> {country.name}
          </h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
            <span className="font-semibold text-ink">Prayer focus:</span> pray
            for the churches, families, and leaders of {country.name} this
            week.
          </p>
        </>
      ) : (
        <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-muted">
          Pray for a different country each week with Country of the Week.
        </p>
      )}
      <a
        href="https://thecountryoftheweek.com"
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-canvas-border px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:text-accent"
      >
        Visit thecountryoftheweek.com
      </a>
    </section>
  );
}

export function ReadingPlanCard() {
  return (
    <section className="flex flex-col rounded-xl border border-canvas-border bg-canvas-panel p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-gold">
        Reading Plan
      </p>
      <h3 className="mt-3 font-serif text-2xl font-semibold text-ink">
        Genesis to Revelation
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
        One chapter a day through the whole Bible. Check off each chapter as
        you read and watch your progress grow.
      </p>
      <Link
        href="/reading-plan"
        className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-canvas-border px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent hover:text-accent"
      >
        Today’s chapter
      </Link>
    </section>
  );
}
