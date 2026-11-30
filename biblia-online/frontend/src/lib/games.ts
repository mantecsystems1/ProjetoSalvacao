/** Regras puras dos jogos no navegador (sem React), testadas em games.test.ts. */

export type RandomFn = () => number;

/** Embaralha (Fisher–Yates). Com 2+ palavras diferentes, nunca devolve a ordem original. */
export function shuffleWords(words: string[], random: RandomFn = Math.random): string[] {
  if (words.length < 2 || new Set(words).size < 2) return [...words];

  for (let attempt = 0; attempt < 10; attempt++) {
    const copy = [...words];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (copy.join(" ") !== words.join(" ")) return copy;
  }
  return [...words.slice(1), words[0]];
}

/** Compara sem ligar para maiúsculas, acentos e pontuação. */
export function normalizeWord(word: string) {
  return word
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();
}

export function isCorrectOrder(answer: string[], expected: string[]) {
  return answer.length === expected.length && answer.every((word, i) => normalizeWord(word) === normalizeWord(expected[i]));
}

/**
 * Esconde uma fração das palavras (0 = nenhuma, 1 = todas), sempre as mesmas para o mesmo texto e fração,
 * para que cada rodada da memorização só acrescente lacunas.
 */
export function maskWords(text: string, ratio: number): string {
  const words = text.split(" ");
  const ranked = words
    .map((word, index) => ({ index, key: hash(`${word}:${index}`) }))
    .sort((a, b) => a.key - b.key);
  const hidden = new Set(ranked.slice(0, Math.round(words.length * Math.min(Math.max(ratio, 0), 1))).map((r) => r.index));

  return words.map((word, i) => (hidden.has(i) ? word.replace(/[\p{L}\p{N}]/gu, "_") : word)).join(" ");
}

/** Fração de palavras do versículo que a pessoa escreveu na posição certa. */
export function recallScore(expected: string, typed: string) {
  const want = expected.split(/\s+/).map(normalizeWord).filter(Boolean);
  const got = typed.split(/\s+/).map(normalizeWord).filter(Boolean);
  if (want.length === 0) return 0;
  const hits = want.filter((word, i) => got[i] === word).length;
  return hits / want.length;
}

export const RECALL_PASS = 0.9;

// --- Revisão espaçada ---------------------------------------------------------

export type MemorizeItem = {
  id: string;
  reference: string;
  text: string;
  /** Quantas revisões seguidas a pessoa acertou. */
  step: number;
  dueAt: string;
  memorized: boolean;
};

/** Dias até a próxima revisão depois de cada acerto. Ao acertar a última, o versículo conta como memorizado. */
export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 14];

const DAY_MS = 24 * 60 * 60 * 1000;

export function newMemorizeItem(id: string, reference: string, text: string, now: Date): MemorizeItem {
  return { id, reference, text, step: 0, dueAt: now.toISOString(), memorized: false };
}

/** Acerto: avança para o próximo intervalo. Erro: volta ao começo e revisa amanhã. */
export function reviewItem(item: MemorizeItem, passed: boolean, now: Date): MemorizeItem {
  if (!passed) return { ...item, step: 0, dueAt: new Date(now.getTime() + DAY_MS).toISOString() };

  const days = REVIEW_INTERVAL_DAYS[Math.min(item.step, REVIEW_INTERVAL_DAYS.length - 1)];
  const step = item.step + 1;
  return {
    ...item,
    step,
    memorized: item.memorized || step >= REVIEW_INTERVAL_DAYS.length,
    dueAt: new Date(now.getTime() + days * DAY_MS).toISOString(),
  };
}

export function isDue(item: MemorizeItem, now: Date) {
  return Date.parse(item.dueAt) <= now.getTime();
}

function hash(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
