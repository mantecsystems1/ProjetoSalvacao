import { api } from "@/lib/api-client";
import type { VerseRef } from "@/lib/games-api";

export type ChallengeSummary = {
  code: string;
  title: string;
  versionCode: string;
  versionName: string;
  createdBy: string;
  questionCount: number;
  participants: number;
  createdAtUtc: string;
  expiresAtUtc: string;
  isExpired: boolean;
};

export type ChallengeQuestion = {
  number: number;
  kind: "book" | "complete";
  prompt: string;
  text: string;
  options: string[];
  reference: VerseRef;
};

export type ChallengeResult = {
  score: number;
  total: number;
  correctIndexes: number[];
  answers: number[];
  position: number;
};

export type ChallengePlay = { summary: ChallengeSummary; questions: ChallengeQuestion[]; myResult: ChallengeResult | null };

export type RankingItem = { position: number; displayName: string; score: number; total: number; playedAtUtc: string; isMe: boolean };

export function challengePath(code: string) {
  return `/desafio/${encodeURIComponent(code)}`;
}

export async function createChallenge(bibleVersionId: string, title: string, questionCount = 10): Promise<ChallengeSummary> {
  return (await api.post<ChallengeSummary>("/challenges", { bibleVersionId, title: title.trim() || null, questionCount })).data;
}

export async function fetchChallenge(code: string): Promise<ChallengePlay> {
  return (await api.get<ChallengePlay>(`/challenges/${encodeURIComponent(code)}`)).data;
}

export async function submitChallenge(code: string, answers: number[]): Promise<ChallengeResult> {
  return (await api.post<ChallengeResult>(`/challenges/${encodeURIComponent(code)}/entries`, { answers })).data;
}

export async function fetchRanking(code: string): Promise<RankingItem[]> {
  return (await api.get<RankingItem[]>(`/challenges/${encodeURIComponent(code)}/ranking`)).data;
}

export async function fetchMyChallenges(): Promise<ChallengeSummary[]> {
  return (await api.get<ChallengeSummary[]>("/me/challenges")).data;
}

/** Só aceita caminhos internos ("/desafio/X"), nunca "//site.com" ou URLs completas: evita redirecionar para fora. */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}

/** Texto para compartilhar no WhatsApp/redes. */
export function shareText(summary: Pick<ChallengeSummary, "title" | "questionCount">, url: string) {
  return `${summary.title}: ${summary.questionCount} perguntas da Bíblia. Será que você me vence? ${url}`;
}
