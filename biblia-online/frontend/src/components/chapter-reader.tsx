"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Heart, HeartOff, Copy, Check, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useBibleStore } from "@/stores/bible-store";
import type { BibleVersion, Chapter, ReadingHistoryItem } from "@/lib/types";
import { cn } from "@/lib/utils";

function verseFavoriteId(versionCode: string, bookSlug: string, chapterNumber: number, verseNumber: number) {
  return `${versionCode}:${bookSlug}:${chapterNumber}:${verseNumber}`;
}

export function ChapterReader({
  version,
  chapter,
}: {
  version: BibleVersion;
  chapter: Chapter;
}) {
  const favorites = useBibleStore((state) => state.favorites);
  const toggleFavorite = useBibleStore((state) => state.toggleFavorite);
  const addHistory = useBibleStore((state) => state.addHistory);
  const cacheChapter = useBibleStore((state) => state.cacheChapter);
  const [copiedVerseNum, setCopiedVerseNum] = useState<number | null>(null);

  useEffect(() => {
    cacheChapter(chapter);

    const historyItem: ReadingHistoryItem = {
      id: `${version.code}:${chapter.bookSlug}:${chapter.chapterNumber}`,
      bibleVersionId: version.id,
      versionCode: version.code,
      bookId: chapter.bookId,
      bookSlug: chapter.bookSlug,
      bookTitle: chapter.bookTitle,
      chapterNumber: chapter.chapterNumber,
      lastReadAtUtc: new Date().toISOString(),
    };

    addHistory(historyItem);
  }, [addHistory, cacheChapter, chapter, version.code, version.id]);

  const favoriteSet = useMemo(
    () => new Set(favorites.map((favorite) => favorite.id)),
    [favorites],
  );

  const chapterFavoriteCount = favorites.filter(
    (favorite) =>
      favorite.versionCode === version.code &&
      favorite.bookSlug === chapter.bookSlug &&
      favorite.chapterNumber === chapter.chapterNumber,
  ).length;

  const copyVerse = (verseNumber: number, text: string) => {
    const formatted = `"${text}" — ${chapter.bookTitle} ${chapter.chapterNumber}:${verseNumber} (${version.code})`;
    navigator.clipboard.writeText(formatted);
    setCopiedVerseNum(verseNumber);
    setTimeout(() => setCopiedVerseNum(null), 2000);
  };

  return (
    <div className="space-y-6">
      <Card className="border-amber-500/25 bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-display text-3xl font-bold text-foreground">
            {`${chapter.bookTitle} ${chapter.chapterNumber}`}
          </CardTitle>
          <CardDescription className="text-sm font-medium">
            {version.name} • {chapter.verses.length} versículos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              {version.code}
            </span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              {chapterFavoriteCount} favorito(s) local(is)
            </span>
            <Link
              href={`/buscar?version=${encodeURIComponent(version.code)}`}
              className={cn(buttonVariants({ size: "sm", variant: "outline" }), "gap-1.5 rounded-full border-amber-500/30 text-xs font-semibold")}
            >
              <Search className="size-3.5" /> Buscar nesta versão
            </Link>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4 font-serif">
        {chapter.verses.map((verse) => {
          const id = verseFavoriteId(version.code, chapter.bookSlug, chapter.chapterNumber, verse.verseNumber);
          const isFavorite = favoriteSet.has(id);
          const isCopied = copiedVerseNum === verse.verseNumber;

          return (
            <article
              key={verse.verseNumber}
              className="group relative rounded-2xl border border-transparent p-4 transition-all hover:border-amber-500/30 hover:bg-amber-500/5 dark:hover:bg-amber-400/5"
            >
              <div className="flex items-start gap-3">
                <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 font-sans text-xs font-bold text-amber-700 ring-1 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300">
                  {verse.verseNumber}
                </span>

                <div className="flex-1 space-y-2">
                  <p className="text-lg leading-relaxed text-foreground selection:bg-amber-500/30 sm:text-xl">
                    {verse.text}
                  </p>

                  <div className="flex items-center gap-2 pt-1 font-sans opacity-80 transition group-hover:opacity-100">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        toggleFavorite({
                          id,
                          bibleVersionId: version.id,
                          versionCode: version.code,
                          bookId: chapter.bookId,
                          bookSlug: chapter.bookSlug,
                          bookTitle: chapter.bookTitle,
                          chapterNumber: chapter.chapterNumber,
                          verseNumber: verse.verseNumber,
                          createdAtUtc: new Date().toISOString(),
                        })
                      }
                      className={cn(
                        "h-7 rounded-full px-2.5 text-xs transition",
                        isFavorite
                          ? "bg-rose-500/15 font-semibold text-rose-600 dark:text-rose-400"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {isFavorite ? <Heart className="mr-1 size-3.5 fill-current text-rose-600 dark:text-rose-400" /> : <HeartOff className="mr-1 size-3.5" />}
                      {isFavorite ? "Favoritado" : "Favoritar"}
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyVerse(verse.verseNumber, verse.text)}
                      className="h-7 rounded-full px-2.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                      {isCopied ? (
                        <>
                          <Check className="mr-1 size-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-600 dark:text-emerald-400">Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="mr-1 size-3.5" />
                          Copiar
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
