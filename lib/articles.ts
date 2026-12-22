import "server-only";
import fs from "fs";
import path from "path";

// The Word from a Friend (Substack). Fetched server-side and cached by
// Next/Vercel for six hours; bundled JSON is last-good fallback if feed
// is unavailable. No daily GitHub bot commit needed for articles.
const FEED_URL = "https://trentoncornwell.substack.com/feed";
const ARTICLES_PATH = path.join(process.cwd(), "content", "articles", "substack.json");

export interface Article {
  title: string;
  excerpt: string;
  url: string;
  publishedAt: string;
  author?: string;
  imageUrl?: string;
}

function fallbackArticles(): Article[] {
  if (!fs.existsSync(ARTICLES_PATH)) return [];
  try {
    return JSON.parse(fs.readFileSync(ARTICLES_PATH, "utf8")).articles ?? [];
  } catch {
    return [];
  }
}

function text(block: string, tag: string): string {
  const cdata = block.match(new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`));
  if (cdata) return cdata[1].trim();
  return block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1]?.trim() ?? "";
}

function parseFeed(xml: string): Article[] {
  const articles: Article[] = [];
  for (const match of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const block = match[1];
    const title = text(block, "title");
    const url = text(block, "link");
    if (!title || !url) continue;
    const pubDate = text(block, "pubDate");
    articles.push({
      title,
      excerpt: text(block, "description"),
      url,
      publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
      author: text(block, "dc:creator") || undefined,
      imageUrl: block.match(/<enclosure url="([^"]+)"/)?.[1],
    });
  }
  return articles;
}

export async function getFeaturedArticles(limit = 3): Promise<Article[]> {
  let articles: Article[] = [];
  try {
    const res = await fetch(FEED_URL, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "application/rss+xml, application/xml, text/xml, */*",
      },
      next: { revalidate: 21600 },
    });
    if (res.ok) articles = parseFeed(await res.text());
  } catch {
    articles = [];
  }
  if (articles.length === 0) articles = fallbackArticles();
  return articles
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, limit);
}
