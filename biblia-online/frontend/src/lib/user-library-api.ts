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
