import { api } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";

export type VerseRef = {
  versionCode: string;
  bookSlug: string;
  bookTitle: string;
  chapterNumber: number;
  verseNumber: number;
};

export type QuizQuestion = {
  number: number;
  kind: "book" | "complete";
  prompt: string;
  text: string;
  options: string[];
  correctIndex: number;
  reference: VerseRef;
};

export type Quiz = { bibleVersionId: string; versionCode: string; questions: QuizQuestion[] };

export type VersePuzzle = { reference: VerseRef; text: string; words: string[]; level: number };

export type GameKind = "quiz" | "montar" | "memorizar" | "personagem";

export type Achievement = {
  code: string;
  title: string;
  description: string;
  achieved: boolean;
  progress: number;
  goal: number;
};

export type Achievements = { streakDays: number; items: Achievement[] };

export function formatRef(ref: VerseRef) {
  return `${ref.bookTitle} ${ref.chapterNumber}:${ref.verseNumber}`;
}

export async function fetchQuiz(versionId: string, count = 10): Promise<Quiz> {
  return (await api.get<Quiz>("/games/quiz", { params: { versionId, count } })).data;
}

export async function fetchVersePuzzle(versionId: string, level: number): Promise<VersePuzzle> {
  return (await api.get<VersePuzzle>("/games/verse-puzzle", { params: { versionId, level } })).data;
}

/** Registra a partida na conta (para conquistas e sequência). Sem login, não faz nada. */
export async function recordAttempt(game: GameKind, score: number, total: number): Promise<void> {
  if (!useAuthStore.getState().token) return;
  try {
    await api.post("/me/games/attempts", { game, score, total });
  } catch {
    // Jogar não depende disso: se falhar, a partida só não conta para as conquistas.
  }
}

export async function fetchAchievements(): Promise<Achievements> {
  return (await api.get<Achievements>("/me/achievements")).data;
}
