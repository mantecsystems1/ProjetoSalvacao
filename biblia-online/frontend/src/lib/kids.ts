import { CHARACTERS, type BibleCharacter } from "@/data/characters";
import { normalizeWord, shuffleWords, type RandomFn } from "@/lib/games";

/** Versículos curtos e conhecidos para o modo kids. O texto vem da API, na versão escolhida. */
export const KIDS_VERSES = [
  { book: "genesis", bookTitle: "Gênesis", chapter: 1, verse: 1 },
  { book: "psalms", bookTitle: "Salmos", chapter: 23, verse: 1 },
  { book: "philippians", bookTitle: "Filipenses", chapter: 4, verse: 13 },
  { book: "psalms", bookTitle: "Salmos", chapter: 119, verse: 105 },
  { book: "ephesians", bookTitle: "Efésios", chapter: 6, verse: 1 },
  { book: "psalms", bookTitle: "Salmos", chapter: 118, verse: 24 },
  { book: "psalms", bookTitle: "Salmos", chapter: 56, verse: 3 },
  { book: "1-john", bookTitle: "1 João", chapter: 4, verse: 19 },
  { book: "psalms", bookTitle: "Salmos", chapter: 150, verse: 6 },
  { book: "psalms", bookTitle: "Salmos", chapter: 136, verse: 1 },
  { book: "1-thessalonians", bookTitle: "1 Tessalonicenses", chapter: 5, verse: 17 },
  { book: "john", bookTitle: "João", chapter: 11, verse: 35 },
] as const;

export type KidsVerse = (typeof KIDS_VERSES)[number];

/** Personagens que crianças costumam conhecer das histórias da escola dominical. */
export const KIDS_CHARACTER_IDS = [
  "adao", "noe", "abraao", "jose-do-egito", "moises", "sansao", "davi", "ester", "daniel", "jonas",
  "maria", "pedro", "zaqueu", "lazaro",
];

export const KIDS_CHARACTERS: BibleCharacter[] = KIDS_CHARACTER_IDS.map((id) => {
  const character = CHARACTERS.find((c) => c.id === id);
  if (!character) throw new Error(`Personagem do modo kids não encontrado: ${id}`);
  return character;
});

/** Tira títulos que algumas versões põem dentro do versículo, como "(Nun) :" no Salmo 119. */
export function cleanVerseText(text: string) {
  return text.replace(/^\s*\([^)]*\)\s*:?\s*/, "").trim();
}

export type CharacterRound = {
  character: BibleCharacter;
  /** As duas dicas mais fáceis (3ª e 4ª). */
  clues: string[];
  options: string[];
};

/** "Quem sou eu?" com 3 opções grandes, usando só as dicas mais fáceis. */
export function buildCharacterRound(character: BibleCharacter, random: RandomFn = Math.random): CharacterRound {
  const others = KIDS_CHARACTERS.filter((c) => c.id !== character.id);
  const distractors = shuffleWords(others.map((c) => c.name), random).slice(0, 2);
  const options = shuffleWords([character.name, ...distractors], random);
  return { character, clues: [character.clues[2].text, character.clues[3].text], options };
}

export type FillBlankRound = { display: string; answer: string; options: string[] };

// Palavras sem graça para adivinhar (ligam frases, não carregam a ideia do versículo).
const KIDS_STOP_WORDS = new Set(
  [
    "porque", "senhor", "todas", "todos", "quando", "sobre", "aquele", "para", "pelo", "pela", "como", "mais",
    "seus", "suas", "este", "esta", "isso", "eles", "elas", "nele", "nela", "onde",
  ].map(normalizeWord),
);

/**
 * "Complete o versículo": esconde a palavra mais longa (mais fácil de lembrar)
 * e oferece 3 opções vindas de outros versículos.
 */
export function buildFillBlank(text: string, otherWords: string[], random: RandomFn = Math.random): FillBlankRound | null {
  const words = text.split(/\s+/);
  const candidates = words
    .map((raw, index) => ({ index, word: raw.replace(/[^\p{L}-]/gu, "") }))
    .filter((w) => w.word.length >= 4 && !KIDS_STOP_WORDS.has(normalizeWord(w.word)))
    .sort((a, b) => b.word.length - a.word.length);
  if (candidates.length === 0) return null;

  const pick = candidates[0];
  const distractors = [...new Set(otherWords.map((w) => w.replace(/[^\p{L}-]/gu, "")))]
    .filter((w) => w.length >= 4 && normalizeWord(w) !== normalizeWord(pick.word) && !KIDS_STOP_WORDS.has(normalizeWord(w)));
  if (distractors.length < 2) return null;

  const display = words.map((raw, i) => (i === pick.index ? raw.replace(pick.word, "____") : raw)).join(" ");
  const options = shuffleWords([pick.word, ...shuffleWords(distractors, random).slice(0, 2)], random);
  return { display, answer: pick.word, options };
}
