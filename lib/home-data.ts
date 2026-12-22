// Curated homepage data: Verse of the Day rotation and Country of the Week.

export interface DailyVerse {
  reference: string;
  text: string;
  bookSlug: string;
  chapter: number;
}

// KJV text, curated for daily rotation.
export const DAILY_VERSES: DailyVerse[] = [
  { reference: "Psalm 118:24", text: "This is the day which the LORD hath made; we will rejoice and be glad in it.", bookSlug: "psalms", chapter: 118 },
  { reference: "Lamentations 3:22-23", text: "It is of the LORD's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.", bookSlug: "lamentations", chapter: 3 },
  { reference: "Joshua 1:9", text: "Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.", bookSlug: "joshua", chapter: 1 },
  { reference: "Psalm 46:1", text: "God is our refuge and strength, a very present help in trouble.", bookSlug: "psalms", chapter: 46 },
  { reference: "Isaiah 41:10", text: "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.", bookSlug: "isaiah", chapter: 41 },
  { reference: "Philippians 4:13", text: "I can do all things through Christ which strengtheneth me.", bookSlug: "philippians", chapter: 4 },
  { reference: "Proverbs 3:5", text: "Trust in the LORD with all thine heart; and lean not unto thine own understanding.", bookSlug: "proverbs", chapter: 3 },
  { reference: "Psalm 19:14", text: "Let the words of my mouth, and the meditation of my heart, be acceptable in thy sight, O LORD, my strength, and my redeemer.", bookSlug: "psalms", chapter: 19 },
  { reference: "John 1:1", text: "In the beginning was the Word, and the Word was with God, and the Word was God.", bookSlug: "john", chapter: 1 },
  { reference: "Romans 8:28", text: "And we know that all things work together for good to them that love God, to them who are the called according to his purpose.", bookSlug: "romans", chapter: 8 },
  { reference: "Psalm 23:1", text: "The LORD is my shepherd; I shall not want.", bookSlug: "psalms", chapter: 23 },
  { reference: "Genesis 1:1", text: "In the beginning God created the heaven and the earth.", bookSlug: "genesis", chapter: 1 },
  { reference: "Matthew 11:28", text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest.", bookSlug: "matthew", chapter: 11 },
  { reference: "Isaiah 40:31", text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.", bookSlug: "isaiah", chapter: 40 },
  { reference: "Psalm 121:1-2", text: "I will lift up mine eyes unto the hills, from whence cometh my help. My help cometh from the LORD, which made heaven and earth.", bookSlug: "psalms", chapter: 121 },
  { reference: "John 3:16", text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.", bookSlug: "john", chapter: 3 },
  { reference: "Galatians 2:20", text: "I am crucified with Christ: nevertheless I live; yet not I, but Christ liveth in me: and the life which I now live in the flesh I live by the faith of the Son of God, who loved me, and gave himself for me.", bookSlug: "galatians", chapter: 2 },
  { reference: "Psalm 34:8", text: "O taste and see that the LORD is good: blessed is the man that trusteth in him.", bookSlug: "psalms", chapter: 34 },
  { reference: "Hebrews 11:1", text: "Now faith is the substance of things hoped for, the evidence of things not seen.", bookSlug: "hebrews", chapter: 11 },
  { reference: "Micah 6:8", text: "He hath shewed thee, O man, what is good; and what doth the LORD require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?", bookSlug: "micah", chapter: 6 },
  { reference: "Psalm 90:12", text: "So teach us to number our days, that we may apply our hearts unto wisdom.", bookSlug: "psalms", chapter: 90 },
  { reference: "Colossians 3:23", text: "And whatsoever ye do, do it heartily, as to the Lord, and not unto men.", bookSlug: "colossians", chapter: 3 },
  { reference: "James 1:5", text: "If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.", bookSlug: "james", chapter: 1 },
  { reference: "Psalm 51:10", text: "Create in me a clean heart, O God; and renew a right spirit within me.", bookSlug: "psalms", chapter: 51 },
  { reference: "John 14:6", text: "Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.", bookSlug: "john", chapter: 14 },
  { reference: "Romans 15:13", text: "Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.", bookSlug: "romans", chapter: 15 },
  { reference: "Psalm 37:4", text: "Delight thyself also in the LORD; and he shall give thee the desires of thine heart.", bookSlug: "psalms", chapter: 37 },
  { reference: "Zephaniah 3:17", text: "The LORD thy God in the midst of thee is mighty; he will save, he will rejoice over thee with joy; he will rest in his love, he will joy over thee with singing.", bookSlug: "zephaniah", chapter: 3 },
  { reference: "1 Corinthians 16:14", text: "Let all your things be done with charity.", bookSlug: "1-corinthians", chapter: 16 },
  { reference: "Psalm 143:8", text: "Cause me to hear thy lovingkindness in the morning; for in thee do I trust: cause me to know the way wherein I should walk; for I lift up my soul unto thee.", bookSlug: "psalms", chapter: 143 },
  { reference: "Revelation 21:4", text: "And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.", bookSlug: "revelation", chapter: 21 },
];

// Deterministic by calendar day, so every visitor sees the same verse.
export function getVerseOfDay(date: Date): DailyVerse {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const dayOfYear = Math.floor((today - start) / 86_400_000);
  return DAILY_VERSES[dayOfYear % DAILY_VERSES.length];
}

export interface CountryWeek {
  name: string;
  flag: string;
  // Sunday the week begins, ISO date (local calendar).
  startsOn: string;
}

// Schedule from thecountryoftheweek.com. Add future weeks here as they
// are published; the card falls back to a generic link once the last
// known week has passed.
export const COUNTRY_SCHEDULE: CountryWeek[] = [
  { name: "Mauritius", flag: "🇲🇺", startsOn: "2026-12-20" },
  { name: "Mayotte", flag: "🇾🇹", startsOn: "2026-12-27" },
  { name: "Mexico", flag: "🇲🇽", startsOn: "2027-01-03" },
];

export function getCountryOfWeek(date: Date): CountryWeek | undefined {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  let current: CountryWeek | undefined;
  for (const entry of COUNTRY_SCHEDULE) {
    const [y, m, d] = entry.startsOn.split("-").map(Number);
    const start = new Date(y, m - 1, d);
    const end = new Date(start.getTime() + 7 * 86_400_000);
    if (today >= start && today < end) current = entry;
  }
  return current;
}

// Chapters per book, Genesis to Revelation, in BOOKS order.
export const CHAPTER_COUNTS: number[] = [
  50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 10, 42,
  150, 31, 12, 8, 66, 52, 5, 48, 12, 14, 3, 9, 1, 4, 7, 3, 3, 3, 2, 14, 4,
  28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5,
  3, 5, 1, 1, 1, 22,
];
