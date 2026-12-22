"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { SermonGroup } from "@/lib/sermons";
import { formatDuration, getSermonHref } from "@/lib/sermon-format";

interface SermonArchiveProps {
  grouped: SermonGroup[];
}

const SOURCE_LABELS: Record<string, string> = {
  youtube: "YouTube",
  sermonaudio: "SermonAudio",
  logos: "Logos",
};

export default function SermonArchive({ grouped }: SermonArchiveProps) {
  const [query, setQuery] = useState("");
  const [selectedBook, setSelectedBook] = useState("All books");
  const [selectedSource, setSelectedSource] = useState("All sources");
  const [chip, setChip] = useState("All");

  const sources = useMemo(() => {
    const set = new Set<string>();
    grouped.forEach((g) => g.sermons.forEach((s) => set.add(s.source)));
    return Array.from(set);
  }, [grouped]);

  const chips = useMemo(() => {
    const values = new Set<string>(["All"]);
    grouped.forEach((g) =>
      g.sermons.forEach((s) => {
        if (s.serviceType) values.add(s.serviceType);
        values.add(SOURCE_LABELS[s.source] ?? s.source);
        values.add(String(new Date(s.publishedAt).getFullYear()));
      })
    );
    return Array.from(values);
  }, [grouped]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return grouped
      .filter((g) => selectedBook === "All books" || g.book === selectedBook)
      .flatMap((g) => g.sermons)
      .filter((s) => {
        const date = new Date(s.publishedAt);
        const passage = s.book
          ? `${s.book} ${s.chapter ?? ""}`.trim()
          : "";
        const series = s.title.split(/[|\-–]/).join(" ");
        const haystack = [
          s.title,
          series,
          s.description,
          passage,
          s.book ?? "",
          s.speaker ?? "",
          s.serviceType ?? "",
          SOURCE_LABELS[s.source] ?? s.source,
          s.notesText ?? "",
          s.publishedAt,
          date.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          }),
          String(date.getFullYear()),
        ]
          .join(" ")
          .toLowerCase();
        const matchesChip =
          chip === "All" ||
          s.serviceType === chip ||
          (SOURCE_LABELS[s.source] ?? s.source) === chip ||
          String(date.getFullYear()) === chip;
        return (
          matchesChip &&
          (selectedSource === "All sources" || s.source === selectedSource) &&
          (!q || q.split(/\s+/).every((word) => haystack.includes(word)))
        );
      })
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
  }, [grouped, query, selectedBook, selectedSource, chip]);

  if (grouped.length === 0) {
    return (
      <div className="mt-8 rounded-lg bg-canvas-panel p-5 text-sm text-slate-600">
        No sermons have synced yet. Check back soon.
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search passage, series, topic, title, or date…"
          aria-label="Search sermons by passage, series, topic, title, or date"
          className="min-h-[44px] w-full rounded-md border border-canvas-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent sm:flex-1"
        />
        <select
          value={selectedBook}
          onChange={(e) => setSelectedBook(e.target.value)}
          aria-label="Filter by book"
          className="min-h-[44px] rounded-md border border-canvas-border bg-canvas px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option>All books</option>
          {grouped.map((g) => (
            <option key={g.book}>{g.book}</option>
          ))}
        </select>
        {sources.length > 1 && (
          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            aria-label="Filter by source"
            className="min-h-[44px] rounded-md border border-canvas-border bg-canvas px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          >
            <option>All sources</option>
            {sources.map((s) => (
              <option key={s} value={s}>
                {SOURCE_LABELS[s] ?? s}
              </option>
            ))}
          </select>
        )}
      </div>

      <div
        className="mt-4 flex flex-wrap gap-2"
        role="group"
        aria-label="Quick filters"
      >
        {chips.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setChip(value)}
            aria-pressed={chip === value}
            className={`inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 text-sm font-medium transition ${
              chip === value
                ? "border-accent bg-accent text-white"
                : "border-canvas-border bg-canvas-panel text-ink hover:border-accent hover:text-accent"
            }`}
          >
            {value}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-slate-500" aria-live="polite">
        {filtered.length} sermon{filtered.length === 1 ? "" : "s"} found
      </p>

      {filtered.length === 0 && (
        <p className="mt-8 text-sm text-slate-500">
          No sermons match that search.
        </p>
      )}

      <ul className="mt-4 flex flex-col gap-2">
        {filtered.map((sermon) => (
          <li key={sermon.id}>
            <Link
              href={getSermonHref(sermon)}
              className="flex min-h-[44px] flex-col gap-1 rounded-lg border border-canvas-border bg-canvas-elevated p-4 transition hover:border-accent/50 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">{sermon.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {new Date(sermon.publishedAt).toLocaleDateString(undefined, {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                  {sermon.chapter
                    ? ` · ${sermon.book} ${sermon.chapter}`
                    : ""}
                  {" · "}
                  {SOURCE_LABELS[sermon.source] ?? sermon.source}
                  {sermon.serviceType ? ` · ${sermon.serviceType}` : ""}
                </p>
              </div>
              <span className="shrink-0 text-xs font-medium text-slate-500">
                {sermon.source === "logos"
                  ? "Notes"
                  : formatDuration(sermon.durationSeconds)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
