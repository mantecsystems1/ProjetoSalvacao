import type { BibleVersion, BookListItem, Chapter } from "@/lib/types";
import { getServerApiUrl } from "@/lib/env";

/** Erro da API com o status HTTP, para separar "não existe" (404) de "API com problema" (5xx, rede). */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    path: string,
  ) {
    super(`HTTP ${status} ${path}`);
  }
}

async function httpJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${getServerApiUrl().replace(/\/$/, "")}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...(init?.headers ?? {}) },
    next: init?.next ?? { revalidate: 300 },
  });
  if (!res.ok) throw new ApiError(res.status, path);
  return (await res.json()) as T;
}

/**
 * Devolve null só quando o recurso não existe (404). Qualquer outra falha é relançada:
 * a página responde com erro 5xx (temporário) em vez de 404, que faria o Google tirar a página do índice.
 */
async function orNullOn404<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export function fetchVersions(languageId?: string): Promise<BibleVersion[]> {
  const query = languageId ? `?languageId=${encodeURIComponent(languageId)}` : "";
  return httpJson<BibleVersion[]>(`/api/v1/versions${query}`);
}

export function fetchVersionByCode(code: string): Promise<BibleVersion | null> {
  return orNullOn404(httpJson<BibleVersion>(`/api/v1/versions/by-code/${encodeURIComponent(code)}`));
}

export function fetchBooksByVersion(versionId: string): Promise<BookListItem[]> {
  return httpJson<BookListItem[]>(`/api/v1/versions/${encodeURIComponent(versionId)}/books`);
}

export async function fetchBookBySlug(versionId: string, bookSlug: string): Promise<BookListItem | null> {
  const books = await fetchBooksByVersion(versionId);
  return books.find((book) => book.slug === bookSlug) ?? null;
}

export function fetchChapter(versionId: string, bookSlug: string, chapter: number): Promise<Chapter | null> {
  return orNullOn404(
    httpJson<Chapter>(`/api/v1/versions/${encodeURIComponent(versionId)}/books/${encodeURIComponent(bookSlug)}/chapters/${chapter}`),
  );
}

const DEFAULT_VERSION_CODES = ["ONBV", "BLIVRE"];

/** Versão padrão para links sem versão: uma em português, senão a primeira da lista. */
export async function fetchDefaultVersion(): Promise<BibleVersion | null> {
  const versions = await fetchVersions();
  for (const code of DEFAULT_VERSION_CODES) {
    const match = versions.find((v) => v.code.toUpperCase() === code);
    if (match) return match;
  }
  return versions[0] ?? null;
}
