"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/stores/auth-store";
import { useBibleStore } from "@/stores/bible-store";
import type { Chapter, ReadingHistoryItem } from "@/lib/types";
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
    // Preferir voz em inglês
    const englishVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith("en"));
    return englishVoice ?? voices[0] ?? null;
  }

  if (isPortugueseVersion) {
    // Preferir voz em português
    const portugueseVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith("pt"));
    return portugueseVoice ?? voices[0] ?? null;
  }

  // Fallback: tentar português primeiro, depois inglês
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold">Ouvir capítulo</p>
          <p className="text-sm text-muted-foreground">
            Reproduz o texto em voz alta usando a síntese de fala do navegador.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" variant="secondary" onClick={handleSpeakToggle}>
            {isSpeaking ? "Parar leitura" : "Ouvir capítulo"}
          </Button>
          {!ttsSupported ? (
            <span className="text-sm text-red-600">Áudio não suportado neste navegador.</span>
          ) : null}
        </div>
      </div>

      {ttsError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {ttsError}
        </div>
      ) : null}

      {token ? (
        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 p-3">
          <p className="text-sm text-muted-foreground">
            Leitura registrada na sua conta. Favoritos ficam sincronizados ao entrar.
          </p>
          <Button
            size="sm"
            variant="secondary"
            disabled={touchHistory.isPending}
            onClick={() => touchHistory.mutate()}
          >
            Atualizar histórico
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Visitante: histórico e favoritos ficam salvos neste dispositivo. Entre para sincronizar com sua conta.
        </p>
      )}

      {favoriteError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {favoriteError}
        </div>
      ) : null}

      <Separator />

      <div className="space-y-6">
        {chapter.verses.map((v) => {
          const localId = verseFavoriteId(chapter.versionCode, chapter.bookSlug, chapter.chapterNumber, v.verseNumber);
          const accountFavorite = accountFavoriteByVerse.get(v.verseNumber);
          const isFavorite = token ? !!accountFavorite : localFavoriteSet.has(localId);
          const isPending = addFavorite.isPending || removeFavorite.isPending;

          return (
            <section key={v.verseNumber} className="flex gap-3">
              <div className="w-10 shrink-0 pt-1 text-right text-sm font-semibold text-muted-foreground">
                {v.verseNumber}
              </div>
              <div className="flex-1 space-y-2">
                <p className="leading-relaxed text-[17px]">{v.text}</p>
                <Button
                  type="button"
                  variant={isFavorite ? "secondary" : "ghost"}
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
                >
                  {isFavorite ? "Remover favorito" : "Favoritar versículo"}
                </Button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
