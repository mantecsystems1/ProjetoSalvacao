import { api } from "@/lib/api-client";
import type { Favorite, ReadingHistoryItem } from "@/lib/types";

export async function fetchAccountFavorites(): Promise<Favorite[]> {
  const response = await api.get<Favorite[]>("/me/favorites");
  return response.data;
}

export async function addAccountFavorite(input: {
  bibleVersionId: string;
  bookId: string;
  chapterNumber: number;
  verseNumber: number;
}): Promise<void> {
  await api.post("/me/favorites", input);
}

export async function removeAccountFavorite(favoriteId: string): Promise<void> {
  await api.delete(`/me/favorites/${favoriteId}`);
}

export async function fetchAccountHistory(take = 50): Promise<ReadingHistoryItem[]> {
  const response = await api.get<ReadingHistoryItem[]>("/me/reading-history", { params: { take } });
  return response.data;
}

export async function touchAccountHistory(input: {
  bibleVersionId: string;
  bookId: string;
  chapterNumber: number;
}): Promise<void> {
  await api.post("/me/reading-history", input);
}

/**
 * Leva para a conta os favoritos salvos neste aparelho antes do login.
 * Devolve os ids locais que já estão na conta (enviados agora, ou recusados por já existirem
 * ou por o versículo não existir mais). Os que falharam por rede ficam para a próxima vez.
 */
export async function syncLocalFavoritesToAccount(localFavorites: Favorite[]): Promise<string[]> {
  const done: string[] = [];

  for (const favorite of localFavorites) {
    try {
      await addAccountFavorite({
        bibleVersionId: favorite.bibleVersionId,
        bookId: favorite.bookId,
        chapterNumber: favorite.chapterNumber,
        verseNumber: favorite.verseNumber,
      });
      done.push(favorite.id);
    } catch (error) {
      const status = (error as { response?: { status?: number } }).response?.status;
      if (status === 400 || status === 409) done.push(favorite.id);
    }
  }

  return done;
}
