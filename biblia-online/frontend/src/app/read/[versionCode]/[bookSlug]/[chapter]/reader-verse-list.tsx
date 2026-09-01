"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Volume2, VolumeX, Heart, Copy, Check, Type, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/stores/auth-store";
import { useBibleStore } from "@/stores/bible-store";
import type { Chapter, ReadingHistoryItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  addAccountFavorite,
  fetchAccountFavorites,
  removeAccountFavorite,
  touchAccountHistory,
} from "@/lib/user-library-api";

function buildChapterText(chapter: Chapter) {
  return chapter.verses.map((verse) => `${verse.verseNumber}. ${verse.text}`).join(" ");
}

function getPreferredVoice(voices: SpeechSynthesisVoice[], versionCode: string | undefined) {
  const normalizedCode = versionCode?.toLowerCase() ?? "";

  const isEnglishVersion = ["web", "webp", "engwebp", "bsb", "kjv2006"].includes(normalizedCode);
  const isPortugueseVersion = ["onbv", "poronbv"].includes(normalizedCode) || normalizedCode.startsWith("pt");

  if (isEnglishVersion) {
    const englishVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith("en"));
    return englishVoice ?? voices[0] ?? null;
  }

  if (isPortugueseVersion) {
    const portugueseVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith("pt"));
    return portugueseVoice ?? voices[0] ?? null;
  }

  const preferPt = voices.find((voice) => voice.lang.toLowerCase().startsWith("pt"));
  const preferEn = voices.find((voice) => voice.lang.toLowerCase().startsWith("en"));
  return preferPt ?? preferEn ?? voices[0] ?? null;
}

function verseFavoriteId(versionCode: string, bookSlug: string, chapterNumber: number, verseNumber: number) {
  return `${versionCode}:${bookSlug}:${chapterNumber}:${verseNumber}`;
}

export function ReaderVerseList({ chapter }: { chapter: Chapter }) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();
  const localFavorites = useBibleStore((state) => state.favorites);
  const toggleLocalFavorite = useBibleStore((state) => state.toggleFavorite);
  const addLocalHistory = useBibleStore((state) => state.addHistory);
  const cacheChapter = useBibleStore((state) => state.cacheChapter);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceLang, setVoiceLang] = useState<string>("pt-BR");
  const [ttsSupported, setTtsSupported] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  const [fontSize, setFontSize] = useState<"sm" | "base" | "lg" | "xl">("lg");
  const [useSerif, setUseSerif] = useState<boolean>(true);
  const [copiedVerseNum, setCopiedVerseNum] = useState<number | null>(null);

  const touchHistory = useMutation({
    mutationFn: async () => {
      await touchAccountHistory({
        bibleVersionId: chapter.bibleVersionId,
        bookId: chapter.bookId,
        chapterNumber: chapter.chapterNumber,
      });
    },
  });

  const favoritesQuery = useQuery({
    queryKey: ["me", "favorites"],
    queryFn: fetchAccountFavorites,
    enabled: !!token,
  });

  const addFavorite = useMutation({
    mutationFn: async (verseNumber: number) => {
      await addAccountFavorite({
        bibleVersionId: chapter.bibleVersionId,
        bookId: chapter.bookId,
        chapterNumber: chapter.chapterNumber,
        verseNumber,
      });
    },
    onSuccess: async () => {
      setFavoriteError(null);
      await queryClient.invalidateQueries({ queryKey: ["me", "favorites"] });
    },
    onError: () => setFavoriteError("Não foi possível salvar este favorito agora."),
  });

  const removeFavorite = useMutation({
    mutationFn: async (favoriteId: string) => {
      await removeAccountFavorite(favoriteId);
    },
    onSuccess: async () => {
      setFavoriteError(null);
      await queryClient.invalidateQueries({ queryKey: ["me", "favorites"] });
    },
    onError: () => setFavoriteError("Não foi possível remover este favorito agora."),
  });

  const chapterText = useMemo(() => buildChapterText(chapter), [chapter]);
  const accountFavorites = useMemo(() => favoritesQuery.data ?? [], [favoritesQuery.data]);
  const accountFavoriteByVerse = useMemo(() => {
    return new Map(
      accountFavorites
        .filter(
          (favorite) =>
            favorite.bibleVersionId === chapter.bibleVersionId &&
            favorite.bookId === chapter.bookId &&
            favorite.chapterNumber === chapter.chapterNumber,
        )
        .map((favorite) => [favorite.verseNumber, favorite]),
    );
  }, [accountFavorites, chapter.bibleVersionId, chapter.bookId, chapter.chapterNumber]);

  const localFavoriteSet = useMemo(() => new Set(localFavorites.map((favorite) => favorite.id)), [localFavorites]);

  useEffect(() => {
    cacheChapter(chapter);

    const historyItem: ReadingHistoryItem = {
      id: `${chapter.versionCode}:${chapter.bookSlug}:${chapter.chapterNumber}`,
      bibleVersionId: chapter.bibleVersionId,
      versionCode: chapter.versionCode,
      bookId: chapter.bookId,
      bookSlug: chapter.bookSlug,
      bookTitle: chapter.bookTitle,
      chapterNumber: chapter.chapterNumber,
      lastReadAtUtc: new Date().toISOString(),
    };

    addLocalHistory(historyItem);
  }, [addLocalHistory, cacheChapter, chapter]);

  useEffect(() => {
    if (!token) return;
    touchHistory.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, chapter.bibleVersionId, chapter.bookId, chapter.chapterNumber]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setTtsSupported(false);
      return;
    }

    setTtsSupported(true);

    const synth = window.speechSynthesis;
    const updateVoices = () => {
      const availableVoices = synth.getVoices();
      setVoices(availableVoices);
      const preferred = getPreferredVoice(availableVoices, chapter.versionCode);
      if (preferred) {
        setVoiceLang(preferred.lang);
      }
    };

    updateVoices();
    synth.addEventListener("voiceschanged", updateVoices);
    return () => synth.removeEventListener("voiceschanged", updateVoices);
  }, [chapter.versionCode]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeakToggle = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setTtsSupported(false);
      setTtsError("Seu navegador não suporta síntese de voz.");
      return;
    }

    const synth = window.speechSynthesis;
    if (isSpeaking) {
      synth.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!chapterText.trim()) {
      setTtsError("Conteúdo do capítulo vazio.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chapterText);

    const normalizedCode = chapter.versionCode?.toLowerCase() ?? "";
    const isEnglishVersion = ["web", "webp", "engwebp", "bsb", "kjv2006"].includes(normalizedCode);
    const isPortugueseVersion = ["onbv", "poronbv"].includes(normalizedCode) || normalizedCode.startsWith("pt");

    if (isEnglishVersion) {
      utterance.lang = "en-US";
    } else if (isPortugueseVersion) {
      utterance.lang = "pt-BR";
    } else {
      utterance.lang = voiceLang;
    }

    const preferredVoice = getPreferredVoice(voices, chapter.versionCode);
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.rate = 0.95;
    utterance.onend = () => {
      setIsSpeaking(false);
    };
    utterance.onerror = () => {
      setTtsError("Houve um erro ao reproduzir o áudio.");
      setIsSpeaking(false);
    };

    synth.cancel();
    synth.speak(utterance);
    setIsSpeaking(true);
    setTtsError(null);
  };

  const copyVerse = (verseNumber: number, text: string) => {
    const formatted = `"${text}" — ${chapter.bookTitle} ${chapter.chapterNumber}:${verseNumber} (${chapter.versionCode})`;
    navigator.clipboard.writeText(formatted);
    setCopiedVerseNum(verseNumber);
    setTimeout(() => setCopiedVerseNum(null), 2000);
  };

  const fontSizeClasses = {
    sm: "text-base leading-relaxed",
    base: "text-lg leading-relaxed sm:text-[19px]",
    lg: "text-xl leading-relaxed sm:text-[22px]",
    xl: "text-2xl leading-relaxed sm:text-[26px]",
  };

  const decreaseFontSize = () => {
    if (fontSize === "xl") setFontSize("lg");
    else if (fontSize === "lg") setFontSize("base");
    else if (fontSize === "base") setFontSize("sm");
  };

  const increaseFontSize = () => {
    if (fontSize === "sm") setFontSize("base");
    else if (fontSize === "base") setFontSize("lg");
    else if (fontSize === "lg") setFontSize("xl");
  };

  return (
    <div className="space-y-6">
      <div className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/20 bg-background/90 p-3 shadow-md backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={isSpeaking ? "destructive" : "default"}
            onClick={handleSpeakToggle}
            className={cn(
              "gap-2 rounded-full font-semibold transition",
              !isSpeaking && "bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white",
            )}
          >
            {isSpeaking ? <VolumeX className="size-4 animate-pulse" /> : <Volume2 className="size-4" />}
            <span>{isSpeaking ? "Parar Leitura" : "Ouvir Capítulo"}</span>
          </Button>
          {!ttsSupported && (
            <span className="text-xs text-destructive">Áudio indisponível</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setUseSerif(!useSerif)}
            className="h-8 rounded-full border border-border px-3 text-xs font-semibold"
            title="Alternar entre fonte Serifa (Leitura) e Sans (Moderna)"
          >
            <Type className="mr-1 size-3.5 text-amber-600 dark:text-amber-400" />
            {useSerif ? "Serifa" : "Sans"}
          </Button>

          <div className="flex items-center gap-1 rounded-full border border-border bg-muted/40 p-0.5">
            <Button
              size="icon"
              variant="ghost"
              onClick={decreaseFontSize}
              disabled={fontSize === "sm"}
              className="size-7 rounded-full"
              title="Diminuir fonte"
            >
              <Minus className="size-3.5" />
            </Button>
            <span className="px-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">A</span>
            <Button
              size="icon"
              variant="ghost"
              onClick={increaseFontSize}
              disabled={fontSize === "xl"}
              className="size-7 rounded-full"
              title="Aumentar fonte"
            >
              <Plus className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {ttsError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {ttsError}
        </div>
      )}

      {favoriteError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {favoriteError}
        </div>
      )}

      <div className={cn("space-y-4 pt-2", useSerif ? "font-serif" : "font-sans")}>
        {chapter.verses.map((v) => {
          const localId = verseFavoriteId(chapter.versionCode, chapter.bookSlug, chapter.chapterNumber, v.verseNumber);
          const accountFavorite = accountFavoriteByVerse.get(v.verseNumber);
          const isFavorite = token ? !!accountFavorite : localFavoriteSet.has(localId);
          const isPending = addFavorite.isPending || removeFavorite.isPending;
          const isCopied = copiedVerseNum === v.verseNumber;

          return (
            <article
              key={v.verseNumber}
              id={`v${v.verseNumber}`}
              className="group relative rounded-2xl border border-transparent p-4 transition-all duration-200 hover:border-amber-500/30 hover:bg-amber-500/5 dark:hover:bg-amber-400/5"
            >
              <div className="flex items-start gap-3">
                <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 font-sans text-xs font-bold text-amber-700 ring-1 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300">
                  {v.verseNumber}
                </span>

                <div className="flex-1 space-y-2">
                  <p className={cn("text-foreground selection:bg-amber-500/30", fontSizeClasses[fontSize])}>
                    {v.text}
                  </p>

                  <div className="flex items-center gap-2 pt-1 opacity-80 transition group-hover:opacity-100 font-sans">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!!token && (isPending || favoritesQuery.isLoading)}
                      onClick={() => {
                        if (token) {
                          if (accountFavorite) {
                            removeFavorite.mutate(accountFavorite.id);
                          } else {
                            addFavorite.mutate(v.verseNumber);
                          }
                          return;
                        }

                        toggleLocalFavorite({
                          id: localId,
                          bibleVersionId: chapter.bibleVersionId,
                          versionCode: chapter.versionCode,
                          bookId: chapter.bookId,
                          bookSlug: chapter.bookSlug,
                          bookTitle: chapter.bookTitle,
                          chapterNumber: chapter.chapterNumber,
                          verseNumber: v.verseNumber,
                          createdAtUtc: new Date().toISOString(),
                        });
                      }}
                      className={cn(
                        "h-7 rounded-full px-2.5 text-xs transition",
                        isFavorite
                          ? "bg-rose-500/15 font-semibold text-rose-600 hover:bg-rose-500/25 dark:text-rose-400"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Heart className={cn("mr-1 size-3.5", isFavorite && "fill-current")} />
                      {isFavorite ? "Favoritado" : "Favoritar"}
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => copyVerse(v.verseNumber, v.text)}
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
