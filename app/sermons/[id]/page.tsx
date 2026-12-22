import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getSermonById,
  getSermonImageUrl,
  getSermonOutlinePoints,
  getSermonOverview,
} from "@/lib/sermons";
import { formatDuration } from "@/lib/sermon-format";
import { slugifyBook } from "@/lib/bible-data";
import TranslateWidget from "@/components/TranslateWidget";
import { ShareButtons } from "@/components/ClientBits";

interface SermonPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: SermonPageProps): Promise<Metadata> {
  const { id } = await params;
  const sermon = getSermonById(id);
  if (!sermon) return { title: "Sermon — EveryVerse.online" };
  const description =
    getSermonOverview(sermon) ??
    sermon.description?.replace(/\s+/g, " ").slice(0, 180) ??
    `Watch or listen to ${sermon.title} on EveryVerse.online.`;
  const image = getSermonImageUrl(sermon);
  return {
    title: `${sermon.title} — EveryVerse.online`,
    description,
    openGraph: {
      title: sermon.title,
      description,
      type: "article",
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: sermon.title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function SermonPage({ params }: SermonPageProps) {
  const { id } = await params;
  const sermon = getSermonById(id);
  if (!sermon) notFound();

  const overview = getSermonOverview(sermon);
  const outlinePoints = getSermonOutlinePoints(sermon);
  const isAudioFile = /\.(mp3|m4a|ogg)(\?|$)/i.test(sermon.url);
  const date = new Date(sermon.publishedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <Link href="/sermons" className="text-sm text-slate-500 hover:text-ink">
        &larr; Back to sermons
      </Link>

      <div className="mt-4 overflow-hidden rounded-xl border border-canvas-border bg-canvas-elevated">
        {sermon.source === "youtube" ? (
          <div className="aspect-video w-full">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube.com/embed/${sermon.id}`}
              title={sermon.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : isAudioFile ? (
          <div className="bg-canvas-panel p-6">
            <audio controls src={sermon.url} className="w-full" />
          </div>
        ) : sermon.source === "sermonaudio" ? (
          <div className="flex items-center justify-center bg-canvas-panel p-10">
            <a
              href={sermon.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-md bg-accent px-6 py-3 text-sm font-medium text-white transition hover:bg-accent-hover"
            >
              Listen on SermonAudio &rarr;
            </a>
          </div>
        ) : null}

        <div className="p-6 sm:p-8">
          <h1 className="font-serif text-2xl font-bold leading-tight text-ink sm:text-3xl">
            {sermon.title}
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            {date}
            {sermon.durationSeconds
              ? ` · ${formatDuration(sermon.durationSeconds)}`
              : ""}
            {sermon.speaker ? ` · ${sermon.speaker}` : ""}
            {sermon.serviceType ? ` · ${sermon.serviceType}` : ""}
          </p>
          {sermon.book && sermon.chapter && (
            <p className="mt-2 text-sm">
              <Link
                href={`/chapter/${slugifyBook(sermon.book)}/${sermon.chapter}`}
                className="font-semibold text-accent hover:underline"
              >
                Read {sermon.book} {sermon.chapter}
              </Link>
            </p>
          )}
          {overview && (
            <p className="mt-4 leading-relaxed text-slate-600">{overview}</p>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {sermon.source === "youtube" && (
              <a
                href={sermon.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-canvas-border px-4 py-2 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
              >
                Watch on YouTube
              </a>
            )}
            {(sermon.source === "sermonaudio" || isAudioFile) && (
              <a
                href={sermon.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-canvas-border px-4 py-2 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
              >
                Audio
              </a>
            )}
            {sermon.source === "logos" && (
              <a
                href={sermon.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-canvas-border px-4 py-2 text-sm font-semibold text-ink hover:border-accent hover:text-accent"
              >
                Outline on Logos
              </a>
            )}
          </div>
          <div className="mt-4">
            <ShareButtons title={sermon.title} />
          </div>

          {outlinePoints.length > 0 && (
            <section className="mt-8 border-t border-canvas-border pt-6">
              <h2 className="font-serif text-xl font-semibold text-ink">
                Outline
              </h2>
              <ol className="mt-3 list-decimal space-y-2 pl-6 text-slate-700">
                {outlinePoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ol>
            </section>
          )}

          {(sermon.notesHtml || sermon.notesText) && (
            <details className="mt-8 border-t border-canvas-border pt-6">
              <summary className="flex min-h-[44px] cursor-pointer items-center font-serif text-xl font-semibold text-ink">
                Full Outline / Transcript
              </summary>
              {sermon.notesHtml ? (
                <div
                  className="prose prose-slate mt-4 max-w-none"
                  dangerouslySetInnerHTML={{ __html: sermon.notesHtml }}
                />
              ) : (
                <div className="mt-4 whitespace-pre-wrap leading-relaxed text-slate-700">
                  {sermon.notesText}
                </div>
              )}
            </details>
          )}

          {sermon.description && sermon.source !== "logos" && (
            <details className="mt-6">
              <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-ink-muted">
                Original description
              </summary>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {sermon.description}
              </p>
            </details>
          )}

          <div className="mt-8">
            <TranslateWidget />
          </div>
        </div>
      </div>
    </div>
  );
}
