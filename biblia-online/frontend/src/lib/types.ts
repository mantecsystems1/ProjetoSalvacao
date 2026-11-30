export type Language = {
  id: string;
  code: string;
  nativeName: string;
  englishName: string;
  isRtl: boolean;
};

export type BibleVersion = {
  id: string;
  languageId: string;
  code: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  licenseName?: string | null;
  licenseUrl?: string | null;
  sourceName?: string | null;
  sourceUrl?: string | null;
  copyrightNotice?: string | null;
  attributionRequired: boolean;
  shareAlikeRequired: boolean;
  allowCommercialUse: boolean;
  allowDerivatives: boolean;
};

export type BookListItem = {
  id: string;
  canonicalNumber: number;
  slug: string;
  title: string;
  chapterCount: number;
};

export type ChapterRef = {
  bookSlug: string;
  bookTitle: string;
  chapterNumber: number;
};

export type Verse = {
  verseNumber: number;
  text: string;
};

export type Chapter = {
  bibleVersionId: string;
  versionCode: string;
  versionName: string;
  languageCode: string;
  bookId: string;
  bookSlug: string;
  bookTitle: string;
  chapterNumber: number;
  chapterCount: number;
  previous: ChapterRef | null;
  next: ChapterRef | null;
  verses: Verse[];
};

export type SearchHit = {
  bibleVersionId: string;
  versionCode: string;
  bookId: string;
  bookSlug: string;
  bookTitle: string;
  chapterNumber: number;
  verseNumber: number;
  text: string;
  formatted?: string | null;
};

export type SearchResult = {
  items: SearchHit[];
  page: number;
  pageSize: number;
  hasMore: boolean;
  isAvailable: boolean;
  message?: string | null;
};

export type Favorite = {
  id: string;
  bibleVersionId: string;
  versionCode: string;
  bookId: string;
  bookSlug: string;
  bookTitle: string;
  chapterNumber: number;
  verseNumber: number;
  createdAtUtc: string;
};

export type ReadingHistoryItem = {
  id: string;
  bibleVersionId: string;
  versionCode: string;
  bookId: string;
  bookSlug: string;
  bookTitle: string;
  chapterNumber: number;
  lastReadAtUtc: string;
};
