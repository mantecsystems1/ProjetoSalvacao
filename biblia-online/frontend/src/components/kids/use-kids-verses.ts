"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { cleanVerseText, KIDS_VERSES, type KidsVerse } from "@/lib/kids";
import type { Chapter } from "@/lib/types";
import { useGameVersion } from "@/components/games/use-game-version";

export type LoadedKidsVerse = KidsVerse & { text: string; reference: string };

/** Busca o texto dos versículos do modo kids na versão escolhida. Versículos que a versão não tem ficam de fora. */
export function useKidsVerses() {
  const { version } = useGameVersion();

  return useQuery({
    queryKey: ["kids-verses", version?.id],
    enabled: !!version,
    staleTime: 60 * 60 * 1000,
    queryFn: async (): Promise<LoadedKidsVerse[]> => {
      const results = await Promise.allSettled(
        KIDS_VERSES.map(async (ref) => {
          const chapter = (await api.get<Chapter>(`/versions/${version!.id}/books/${ref.book}/chapters/${ref.chapter}`)).data;
          const verse = chapter.verses.find((v) => v.verseNumber === ref.verse);
          if (!verse) throw new Error("versículo ausente");
          return { ...ref, text: cleanVerseText(verse.text), reference: `${ref.bookTitle} ${ref.chapter}:${ref.verse}` };
        }),
      );
      return results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    },
  });
}
