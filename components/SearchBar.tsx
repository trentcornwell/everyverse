"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { slugifyBook } from "@/lib/bible-data";

function parseReference(input: string) {
  const verse = input.trim().match(/^(\d?\s?[A-Za-z ]+?)\s+(\d+):(\d+)$/);
  if (verse) return { book: slugifyBook(verse[1]), chapter: verse[2], verse: verse[3] };
  const chapter = input.trim().match(/^(\d?\s?[A-Za-z ]+?)\s+(\d+)$/);
  if (chapter) return { book: slugifyBook(chapter[1]), chapter: chapter[2], verse: undefined };
  return null;
}

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const id = useId();
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const ref = parseReference(query);
    if (!ref) return;
    router.push(ref.verse ? `/verse/${ref.book}/${ref.chapter}/${ref.verse}` : `/chapter/${ref.book}/${ref.chapter}`);
  }
  return (
    <form onSubmit={handleSubmit} className="w-full" role="search">
      <label htmlFor={id} className="sr-only">Search verses</label>
      <div className="relative">
        <input id={id} type="search" inputMode="search" enterKeyHint="search" autoComplete="off" onChange={(e) => setQuery(e.target.value)} value={query} placeholder='Jump to e.g. "John 3:16"' className="min-h-[48px] w-full rounded-md border border-canvas-border bg-canvas py-3 pl-4 pr-14 text-base text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent" />
        <button type="submit" aria-label="Search" className="absolute right-0 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:text-ink">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5" aria-hidden><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
        </button>
      </div>
    </form>
  );
}
