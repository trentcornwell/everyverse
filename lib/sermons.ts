import "server-only";

// Reads synced sermon data from content/sermons/*.json (one file per
// source: youtube.json, sermonaudio.json, logos.json). Each file is
// regenerated wholesale by its own scheduled GitHub Action (see
// .github/workflows/sync-*-sermons.yml and scripts/sync-*-sermons.mjs) —
// there's no database, matching how study notes work elsewhere in this
// project.

import fs from "fs";
import path from "path";
import { BOOKS, slugifyBook } from "./bible-data";

const SERMONS_DIR = path.join(process.cwd(), "content", "sermons");

export type SermonSource = "youtube" | "sermonaudio" | "logos";

export interface Sermon {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  durationSeconds: number;
  url: string;
  speaker?: string;
  book?: string;
  chapter?: number;
  // Which service this was preached at ("Sunday AM", "Sunday PM",
  // "Wednesday", "Sunday School"), detected at sync time. Undefined when no
  // source text gave a confident signal.
  serviceType?: string;
  // Sermon notes/manuscript, synced from Logos. Rendered as trusted HTML
  // (Trent's own authored content, piped through a known parser — same
  // trust model as study notes, never user-submitted).
  notesHtml?: string;
  notesText?: string;
  // Logos series cover art (e.g. the "Book of Genesis" series graphic),
  // when this sermon belongs to a series that has custom cover art.
  seriesCoverImageUrl?: string;
  sermonCoverImageUrl?: string;
  // True for manually-preserved sermons whose original source page has
  // since been deleted upstream -- `url` is only kept for reference, it
  // 404s, so it shouldn't be rendered as a clickable link.
  sourceRemoved?: boolean;
  source: SermonSource;
}

interface SourceFile {
  sermons: Omit<Sermon, "source">[];
}

function loadSource(filename: string, source: SermonSource): Sermon[] {
  const filePath = path.join(SERMONS_DIR, filename);
  if (!fs.existsSync(filePath)) return [];

  const data: SourceFile = JSON.parse(fs.readFileSync(filePath, "utf8"));
  return (data.sermons ?? []).map((s) => ({ ...s, source }));
}

// Sermons by these speakers are excluded from the whole site. Checked
// against the structured `speaker` field where a source provides one
// (SermonAudio), and as a text match in the title/description otherwise
// (YouTube has no structured speaker field, but guest speakers are
// typically named in the description).
const EXCLUDED_SPEAKERS = ["Austin Gardner", "William Gardner"];

function mentionsExcludedSpeaker(sermon: Omit<Sermon, "source">): boolean {
  const haystack = `${sermon.speaker ?? ""} ${sermon.title} ${sermon.description}`.toLowerCase();
  return EXCLUDED_SPEAKERS.some((name) => haystack.includes(name.toLowerCase()));
}

export function getAllSermons(): Sermon[] {
  const sermons = [
    ...loadSource("youtube.json", "youtube"),
    ...loadSource("sermonaudio.json", "sermonaudio"),
    ...loadSource("logos.json", "logos"),
  ].filter((s) => !mentionsExcludedSpeaker(s));

  return sermons.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export interface SermonGroup {
  book: string;
  sermons: Sermon[];
}

// Grouped in canonical Bible order, with anything that couldn't be matched
// to a book collected at the end.
export function getSermonsGroupedByBook(): SermonGroup[] {
  const all = getAllSermons();
  const byBook = new Map<string, Sermon[]>();
  const uncategorized: Sermon[] = [];

  for (const sermon of all) {
    if (sermon.book) {
      const list = byBook.get(sermon.book) ?? [];
      list.push(sermon);
      byBook.set(sermon.book, list);
    } else {
      uncategorized.push(sermon);
    }
  }

  const groups: SermonGroup[] = BOOKS.filter((book) => byBook.has(book)).map(
    (book) => ({ book, sermons: byBook.get(book)! })
  );

  if (uncategorized.length > 0) {
    groups.push({ book: "Uncategorized", sermons: uncategorized });
  }

  return groups;
}

export function getSermonById(id: string): Sermon | undefined {
  return getAllSermons().find((s) => s.id === id);
}

// How close together (in time) two synced entries need to be to count as
// the same real sermon -- e.g. a YouTube upload and its SermonAudio upload
// of the same Sunday message often land a day or two apart.
const SAME_SERMON_WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

// The homepage's "latest sermon" is specifically the most recent Sunday
// morning message -- not simply whichever sermon (Sunday PM, Wednesday,
// Family Night, a guest speaker's midweek message) happens to have synced
// most recently. `serviceType` (detected at sync time from each source's
// own text -- see scripts/lib/detect-service-type.mjs) is what tells "Sunday
// AM" apart from everything else.
export function getLatestSundayMorningSermon(): Sermon | undefined {
  const sundayMorning = getAllSermons()
    .filter((s) => s.serviceType === "Sunday AM")
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  if (sundayMorning.length === 0) return undefined;

  const mostRecent = sundayMorning[0];

  // Prefer the Logos version of this same real-world sermon (same
  // book/chapter, published within a few days of `mostRecent`) when one
  // exists -- a full outline makes for a far better homepage write-up than
  // a YouTube/SermonAudio entry's raw description, and Logos itself has no
  // serviceType of its own to filter on.
  if (mostRecent.book && mostRecent.chapter) {
    const sameOccurrence = getAllSermons().filter(
      (s) =>
        s.book === mostRecent.book &&
        s.chapter === mostRecent.chapter &&
        Math.abs(new Date(s.publishedAt).getTime() - new Date(mostRecent.publishedAt).getTime()) <=
          SAME_SERMON_WINDOW_MS
    );
    const logosVersion = sameOccurrence.find((s) => s.source === "logos");
    if (logosVersion) return logosVersion;
  }

  return mostRecent;
}

// Fallback graphic when a sermon's series has no custom cover art: the
// church's account avatar on Faithlife/Logos.
export function getLogosAccountImageUrl(): string | undefined {
  const filePath = path.join(SERMONS_DIR, "logos.json");
  if (!fs.existsSync(filePath)) return undefined;
  try {
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return data.accountImageUrl;
  } catch {
    return undefined;
  }
}

// The graphic to show beside a sermon: its series' own cover art when
// available (e.g. the "Book of Genesis" series graphic), falling back to
// the church's general account avatar otherwise.
export function getSermonImageUrl(sermon: Sermon): string | undefined {
  if (sermon.sermonCoverImageUrl) return sermon.sermonCoverImageUrl;
  if (sermon.seriesCoverImageUrl) return sermon.seriesCoverImageUrl;

  // Latest sermon often comes from YouTube/SermonAudio. Borrow artwork from
  // matching Logos sermon: same passage, or overlapping title, within window.
  const words = new Set(sermon.title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3));
  const match = getAllSermons().find((candidate) => {
    if (candidate.source !== "logos") return false;
    if (!candidate.sermonCoverImageUrl && !candidate.seriesCoverImageUrl) return false;
    if (Math.abs(new Date(candidate.publishedAt).getTime() - new Date(sermon.publishedAt).getTime()) > SAME_SERMON_WINDOW_MS) return false;
    if (sermon.book && sermon.chapter && candidate.book === sermon.book && candidate.chapter === sermon.chapter) return true;
    const overlap = candidate.title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => words.has(w)).length;
    return overlap >= 2;
  });
  return match?.sermonCoverImageUrl ?? match?.seriesCoverImageUrl ?? getLogosAccountImageUrl();
}

function truncate(text: string, maxLen = 220): string {
  const trimmed = text.trim();
  return trimmed.length > maxLen ? `${trimmed.slice(0, maxLen).trim()}…` : trimmed;
}

// Hand-written homepage overviews, keyed by sermon ID. Most Logos outlines
// don't lead with a "BIG IDEA:" line (see below), and an outline's opening
// paragraph is usually a scene-setting illustration rather than a summary,
// so a good short description generally has to come from actually reading
// the outline. Not touched by any sync script -- this is where that
// written-by-hand description goes, one entry per featured sermon.
const DESCRIPTION_OVERRIDES_PATH = path.join(SERMONS_DIR, "description-overrides.json");

function loadDescriptionOverrides(): Record<string, string> {
  if (!fs.existsSync(DESCRIPTION_OVERRIDES_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(DESCRIPTION_OVERRIDES_PATH, "utf8"));
  } catch {
    return {};
  }
}

// A short overview for the homepage's latest-sermon callout. Checks for a
// hand-written override first (see above), then falls back to Logos notes
// -- which often lead with a one-line "BIG IDEA:" summary, otherwise the
// start of the notes (minus the "Text: ..." passage-reference line) -- or
// to the source's own description for sources without notes. Logos' own
// `description` is just a bare passage reference (e.g. "Genesis 6:1-5"),
// not a real summary, so it's skipped there.
function getSermonOverviewFallback(sermon: Sermon): string | undefined {
  const override = loadDescriptionOverrides()[sermon.id];
  if (override) return override;

  if (sermon.notesText) {
    const bigIdea = sermon.notesText.match(/BIG IDEA:\s*([\s\S]*?)(?:\n\n|$)/i);
    if (bigIdea?.[1]) return truncate(bigIdea[1].replace(/\s+/g, " "));

    const withoutReferenceLine = sermon.notesText.replace(/^Text:.*\n+/i, "").trim();
    if (withoutReferenceLine) return truncate(withoutReferenceLine.replace(/\s+/g, " "));
  }

  if (sermon.source !== "logos" && sermon.description) {
    return truncate(sermon.description);
  }

  return undefined;
}

export function getSermonsForChapter(bookSlug: string, chapter: number): Sermon[] {
  return getAllSermons().filter(
    (s) => s.book && s.chapter === chapter && slugifyBook(s.book) === bookSlug
  );
}

// Used by the sidebar's Bible tree to decide which chapters are
// bold/clickable — a chapter counts as "having content" if it has a sermon,
// even without a written study note yet. Keys are "bookSlug:chapter".
export function getChaptersWithSermons(): Set<string> {
  const keys = new Set<string>();
  for (const sermon of getAllSermons()) {
    if (sermon.book && sermon.chapter) {
      keys.add(`${slugifyBook(sermon.book)}:${sermon.chapter}`);
    }
  }
  return keys;
}

// Short featured-sermon description, derived from the sermon's outline.
// The featured sermon is usually the YouTube upload, which carries only a
// generic service description, while its outline lives in the matching
// Logos sermon (notesText/notesHtml). So: find that outline, pull its
// "Big Idea" and main points, and compose a 1-2 sentence description of
// at most ~180 characters. Only when no outline can be found/extracted
// do we fall back to the existing overview (override / notes opening /
// source description), shortened the same way.
const MAX_OVERVIEW_CHARS = 180;

function cleanOverviewText(value: string): string {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[*_`#>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function shortenOverview(value: string): string {
  const text = cleanOverviewText(value);
  if (text.length <= MAX_OVERVIEW_CHARS) return text;
  const cut = text.slice(0, MAX_OVERVIEW_CHARS - 1);
  const boundary = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(" "));
  return `${cut.slice(0, boundary > 80 ? boundary : cut.length).trim()}…`;
}

function normalizeSermonTitle(value: string): string {
  return cleanOverviewText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// The sermon whose outline describes this one: itself when it has notes,
// otherwise the best-matching sermon with notes. A title contained in
// the featured title ("Christmas Present" inside "CHRISTMAS PRESENT |
// FULNESS OF TIME") is the strongest signal, then the featured passage
// appearing at the head of the outline, then same book/chapter nearby.
// Book/chapter alone is not enough: an outline's detected passage can
// differ from the passage actually preached.
function findOutlineSermon(sermon: Sermon): Sermon | undefined {
  if (sermon.notesText || sermon.notesHtml) return sermon;
  const sermonTitle = normalizeSermonTitle(sermon.title);
  const passagePrefix =
    sermon.book && sermon.chapter
      ? `${sermon.book.replace(/-/g, " ")} ${sermon.chapter}:`.toLowerCase()
      : undefined;
  let best: Sermon | undefined;
  let bestScore = 0;
  for (const candidate of getAllSermons()) {
    if (candidate.id === sermon.id) continue;
    if (!candidate.notesText && !candidate.notesHtml) continue;
    const daysApart =
      Math.abs(
        Date.parse(candidate.publishedAt) - Date.parse(sermon.publishedAt)
      ) / 86_400_000;
    if (!Number.isFinite(daysApart) || daysApart > 45) continue;
    const candidateTitle = normalizeSermonTitle(candidate.title);
    let score = 0;
    if (
      candidateTitle.length >= 8 &&
      (sermonTitle.includes(candidateTitle) ||
        candidateTitle.includes(sermonTitle))
    ) {
      score = Math.max(score, 100 - daysApart);
    }
    const outlineHead = cleanOverviewText(
      candidate.notesText ?? candidate.notesHtml ?? ""
    )
      .slice(0, 1500)
      .toLowerCase();
    if (passagePrefix && daysApart <= 7 && outlineHead.includes(passagePrefix)) {
      score = Math.max(score, 80 - daysApart);
    }
    if (
      sermon.book &&
      candidate.book === sermon.book &&
      candidate.chapter === sermon.chapter &&
      daysApart <= 3
    ) {
      score = Math.max(score, 60 - daysApart);
    }
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return best;
}

function outlineLines(sermon: Sermon): string[] {
  const raw =
    sermon.notesText ??
    (sermon.notesHtml ?? "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|h\d|li|div)>/gi, "\n");
  return raw.split(/\r?\n/).map(cleanOverviewText).filter(Boolean);
}

function extractBigIdea(lines: string[]): string | undefined {
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^big idea\s*[:\-]?\s*(.*)$/i);
    if (!match) continue;
    const value = match[1].trim() || lines[i + 1] || "";
    if (!value) continue;
    // First sentence only, so quoted verse text after it is dropped.
    const firstSentence = value.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? value;
    return cleanOverviewText(firstSentence);
  }
  return undefined;
}

function cleanMainPoint(value: string): string {
  return cleanOverviewText(value)
    .replace(/^(?:I{1,3}|IV|V|VI{0,3}|IX|X)\.\s+/, "")
    .replace(/\s*\([^)]*\d+:\d+[^)]*\)\s*$/, "")
    .trim();
}

function extractMainPoints(sermon: Sermon, lines: string[]): string[] {
  const points: string[] = [];
  const add = (raw: string) => {
    const point = cleanMainPoint(raw);
    if (
      point.length >= 3 &&
      point.length <= 80 &&
      !/^(scripture reading|introduction|conclusion|text|big idea)\b/i.test(point) &&
      !points.includes(point)
    ) {
      points.push(point);
    }
  };
  for (const line of lines) {
    if (/^(?:I{1,3}|IV|V|VI{0,3}|IX|X)\.\s+/.test(line)) add(line);
  }
  if (points.length === 0 && sermon.notesHtml) {
    const headingPattern = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi;
    let heading: RegExpExecArray | null;
    while ((heading = headingPattern.exec(sermon.notesHtml)) !== null) {
      add(heading[1]);
    }
  }
  return points.slice(0, 4);
}

function joinMainPoints(points: string[]): string {
  const cleaned = points.map((point) => {
    return toOutlineClause(point);
     
       
       
  });
  if (cleaned.length <= 1) return cleaned[0] ?? "";
  if (cleaned.length === 2) return `${cleaned[0]} and ${cleaned[1]}`;
  return `${cleaned.slice(0, -1).join(", ")}, and ${cleaned[cleaned.length - 1]}`;
}

function ensureSentence(value: string): string {
  const text = cleanOverviewText(value);
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function getOutlineDescription(sermon: Sermon): string | undefined {
  const outline = findOutlineSermon(sermon);
  if (!outline) return undefined;
  const lines = outlineLines(outline);
  const bigIdea = extractBigIdea(lines);
  const selected = extractMainPoints(outline, lines);
  while (selected.length > 0) {
    const text = bigIdea
      ? `${ensureSentence(bigIdea)} The outline traces ${joinMainPoints(selected)}.`
      : `This sermon explores ${joinMainPoints(selected)}.`;
    if (text.length <= MAX_OVERVIEW_CHARS) return text;
    selected.pop();
  }
  return bigIdea ? shortenOverview(ensureSentence(bigIdea)) : undefined;
}

export function getSermonOverview(sermon: Sermon): string | undefined {
  const outlineDescription = getOutlineDescription(sermon);
  if (outlineDescription) return outlineDescription;
  const fallback = getSermonOverviewFallback(sermon);
  if (!fallback) return undefined;
  const sentences =
    cleanOverviewText(fallback).match(/[^.!?]+[.!?]+/g) ?? [
      cleanOverviewText(fallback),
    ];
  const meaningful = sentences
    .map((sentence) => sentence.trim())
    .filter(
      (sentence) =>
        sentence &&
        !/(sunday (morning|evening) service at|join us|visit us|\b\d+\s+\w+\s+(road|rd|street|st|avenue|ave)\b)/i.test(
          sentence
        )
    );
  return shortenOverview(meaningful.join(" ") || fallback);
}

// Outline main points are usually title-case questions ("Who Is the
// Redeemer?"). Embedded after "The outline traces", they read better as
// noun clauses ("who the Redeemer is"), so undo the question inversion
// and sentence-case function words, preserving proper/divine names.
const CLAUSE_LOWERCASE_WORDS = new Set([
  "the", "a", "an", "of", "to", "in", "on", "for", "and", "or", "but",
  "with", "from", "by", "at", "as", "is", "are", "was", "were", "be",
  "been", "it", "its", "us", "them", "they", "we", "you", "she", "her",
  "this", "that", "these", "those", "not", "no", "do", "does", "did",
  "have", "has", "had", "will", "would", "can", "could", "should",
  "must", "may", "might", "into", "through", "over", "under", "before",
  "after", "about", "against", "between", "our", "your", "their", "my",
  "me",
]);

function clauseWords(words: string[]): string {
  return words
    .map((word) =>
      CLAUSE_LOWERCASE_WORDS.has(word.toLowerCase())
        ? word.toLowerCase()
        : word
    )
    .join(" ");
}

function thirdPersonVerb(rawVerb: string): string {
  const verb = rawVerb.toLowerCase();
  if (verb === "have") return "has";
  if (/(s|x|z|ch|sh)$/.test(verb)) return `${verb}es`;
  if (/[^aeiou]y$/.test(verb)) return `${verb.slice(0, -1)}ies`;
  return `${verb}s`;
}

function pastTenseVerb(rawVerb: string): string {
  const verb = rawVerb.toLowerCase();
  const irregular: Record<string, string> = {
    bear: "bore", become: "became", begin: "began", break: "broke",
    bring: "brought", buy: "bought", choose: "chose", come: "came",
    cost: "cost", cut: "cut", do: "did", fall: "fell", find: "found",
    forgive: "forgave", give: "gave", grow: "grew", have: "had",
    hold: "held", keep: "kept", know: "knew", lead: "led", let: "let",
    make: "made", meet: "met", overcome: "overcame", pay: "paid",
    put: "put", rise: "rose", say: "said", see: "saw", seek: "sought",
    send: "sent", set: "set", show: "showed", speak: "spoke",
    take: "took", teach: "taught", tell: "told", write: "wrote",
  };
  if (irregular[verb]) return irregular[verb];
  if (/e$/.test(verb)) return `${verb}d`;
  if (/[^aeiou]y$/.test(verb)) return `${verb.slice(0, -1)}ied`;
  return `${verb}ed`;
}

function splitSubject(words: string[]): {
  subject: string[];
  verb?: string;
  rest: string[];
} {
  const subjectLength = ["the", "a", "an", "this", "that"].includes(
    words[0]?.toLowerCase() ?? ""
  )
    ? 2
    : 1;
  return {
    subject: words.slice(0, subjectLength),
    verb: words[subjectLength],
    rest: words.slice(subjectLength + 1),
  };
}

function toOutlineClause(point: string): string {
  const words = point.replace(/[?.!]+$/, "").trim().split(/\s+/);
  const wh = words[0]?.toLowerCase() ?? "";
  if (!["who", "what", "when", "where", "why", "how"].includes(wh)) {
    return clauseWords(words);
  }
  const aux = words[1]?.toLowerCase() ?? "";
  // "Who Is the Redeemer" -> "who the Redeemer is"
  if (["is", "are", "was", "were", "am"].includes(aux) && words.length > 2) {
    return `${wh} ${clauseWords(words.slice(2))} ${aux}`;
  }
  // "Who Does He Redeem" -> "who He redeems";
  // "What Did It Cost" -> "what it cost"
  if (["does", "do", "did"].includes(aux) && words.length > 3) {
    const { subject, verb, rest } = splitSubject(words.slice(2));
    if (verb) {
      const conjugated =
        aux === "did"
          ? pastTenseVerb(verb)
          : aux === "does"
            ? thirdPersonVerb(verb)
            : verb.toLowerCase();
      return [wh, clauseWords(subject), conjugated, clauseWords(rest)]
        .filter(Boolean)
        .join(" ");
    }
  }
  // "How Can God Save" -> "how God can save"
  if (
    ["can", "could", "will", "would", "should", "must"].includes(aux) &&
    words.length > 3
  ) {
    const { subject, verb, rest } = splitSubject(words.slice(2));
    if (verb) {
      return [
        wh,
        clauseWords(subject),
        aux,
        verb.toLowerCase(),
        clauseWords(rest),
      ]
        .filter(Boolean)
        .join(" ");
    }
  }
  return clauseWords([wh, ...words.slice(1)]);
}

// Main outline points for a sermon page, from its own or matching outline.
export function getSermonOutlinePoints(sermon: Sermon): string[] {
  const outline = findOutlineSermon(sermon);
  if (!outline) return [];
  return extractMainPoints(outline, outlineLines(outline));
}
