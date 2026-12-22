import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ChapterTabs from "@/components/ChapterTabs";
import { ChapterTracker, ShareButtons } from "@/components/ClientBits";
import { bookSlugToDisplayName } from "@/lib/bible-data";
import { getChapterVerses } from "@/lib/kjv";
import { getSermonsForChapter } from "@/lib/sermons";
import { getFeaturedArticles } from "@/lib/articles";

interface ChapterPageProps {
  params: Promise<{
    book: string;
    chapter: string;
  }>;
}

export async function generateMetadata({
  params,
}: ChapterPageProps): Promise<Metadata> {
  const { book: bookParam, chapter: chapterParam } = await params;
  const book = bookSlugToDisplayName(bookParam) ?? bookParam;
  const reference = `${book} ${chapterParam}`;
  const description = `Read ${reference} in the King James Version, with sermons, audio, and outlines for this chapter on EveryVerse.online.`;
  return {
    title: `${reference} — EveryVerse.online`,
    description,
    openGraph: {
      title: `${reference} (KJV)`,
      description,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${reference} (KJV)`,
      description,
    },
  };
}

export default async function ChapterPage({ params }: ChapterPageProps) {
  const { book: bookParam, chapter: chapterParam } = await params;
  const chapterNum = Number(chapterParam);
  const book = bookSlugToDisplayName(bookParam) ?? bookParam;
  if (!Number.isInteger(chapterNum) || chapterNum < 1) notFound();
  const reference = `${book} ${chapterNum}`;
  const syncedSermons = getSermonsForChapter(bookParam, chapterNum);
  const verses = getChapterVerses(bookParam, chapterNum);
  const hasAnything = Boolean(verses) || syncedSermons.length > 0;

  const articles = await getFeaturedArticles(50);
  const relatedArticles = articles
    .filter((article) => {
      const haystack = `${article.title} ${article.excerpt}`.toLowerCase();
      return (
        haystack.includes(`${book.toLowerCase()} ${chapterNum}`) ||
        haystack.includes(book.toLowerCase())
      );
    })
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <ChapterTracker
        bookSlug={bookParam}
        bookName={book}
        chapter={chapterNum}
      />
      <Link href="/bible" className="text-sm text-slate-500 hover:text-ink">
        &larr; Browse the Bible
      </Link>
      <div className="mt-6 border-b border-canvas-border pb-8">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
          Chapter Study
        </p>
        <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">
          {reference}
        </h1>
        <div className="mt-4">
          <ShareButtons title={`${reference} (KJV)`} />
        </div>
      </div>

      {hasAnything ? (
        <div className="mt-8">
          <Suspense fallback={null}>
            <ChapterTabs
              reference={reference}
              syncedSermons={syncedSermons}
              verses={verses}
            />
          </Suspense>
        </div>
      ) : (
        <div className="mt-8 rounded-lg bg-canvas-panel p-5 text-slate-600">
          <p>
            The study for {reference} hasn&rsquo;t been published yet. Check
            back soon.
          </p>
        </div>
      )}

      {(syncedSermons.length > 0 || relatedArticles.length > 0) && (
        <section className="mt-12 border-t border-canvas-border pt-8">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Related to {reference}
          </h2>
          {syncedSermons.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">
                Sermons
              </h3>
              <ul className="mt-2 divide-y divide-canvas-border">
                {syncedSermons.slice(0, 5).map((sermon) => (
                  <li key={sermon.id} className="py-3">
                    <Link
                      href={`/sermons/${sermon.id}`}
                      className="inline-flex min-h-[44px] items-center font-serif font-semibold text-ink hover:text-accent"
                    >
                      {sermon.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {relatedArticles.length > 0 && (
            <div className="mt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gold">
                Articles
              </h3>
              <ul className="mt-2 divide-y divide-canvas-border">
                {relatedArticles.map((article) => (
                  <li key={article.url} className="py-3">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center font-serif font-semibold text-ink hover:text-accent"
                    >
                      {article.title}
                    </a>
                    {article.excerpt && (
                      <p className="line-clamp-1 text-sm text-slate-600">
                        {article.excerpt
                          .replace(/<[^>]*>/g, "")
                          .replace(/&[^;]+;/g, " ")
                          .trim()
                          .slice(0, 140)}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
