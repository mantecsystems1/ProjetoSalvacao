"use client";

import { useState } from "react";
import { KidsCelebrate, KidsShell } from "@/components/kids/kids-shell";
import { useKidsVerses, type LoadedKidsVerse } from "@/components/kids/use-kids-verses";
import { isCorrectOrder, shuffleWords } from "@/lib/games";
import { useGamesStore } from "@/stores/games-store";

type Tile = { id: number; word: string };

export default function KidsVersePuzzlePage() {
  const verses = useKidsVerses();
  const addStar = useGamesStore((s) => s.addKidsStar);
  const [verse, setVerse] = useState<LoadedKidsVerse | null>(null);
  const [pool, setPool] = useState<Tile[]>([]);
  const [answer, setAnswer] = useState<Tile[]>([]);
  const [won, setWon] = useState(false);

  // Versículos de até 12 palavras: mais que isso cansa a criança.
  const playable = (verses.data ?? []).filter((v) => {
    const count = v.text.split(/\s+/).length;
    return count >= 3 && count <= 12;
  });

  function next() {
    const options = playable.filter((v) => v.reference !== verse?.reference);
    const chosen = options[Math.floor(Math.random() * options.length)] ?? playable[0];
    if (!chosen) return;
    setVerse(chosen);
    setPool(shuffleWords(chosen.text.split(/\s+/)).map((word, id) => ({ id, word })));
    setAnswer([]);
    setWon(false);
  }

  function pick(tile: Tile) {
    if (!verse || won) return;
    const expected = verse.text.split(/\s+/);
    // Só aceita a palavra certa da vez: a criança vai montando sem errar a ordem.
    if (tile.word !== expected[answer.length]) return;
    const nextAnswer = [...answer, tile];
    setAnswer(nextAnswer);
    setPool((p) => p.filter((t) => t.id !== tile.id));
    if (isCorrectOrder(nextAnswer.map((t) => t.word), expected)) {
      setWon(true);
      addStar();
    }
  }

  return (
    <KidsShell title="Monte o versículo">
      {verses.isLoading ? <p className="text-center">Carregando...</p> : null}
      {verses.isError || (verses.isSuccess && playable.length === 0) ? (
        <p className="text-center">Não foi possível carregar os versículos agora.</p>
      ) : null}

      {!verse && playable.length > 0 ? (
        <div className="text-center">
          <button type="button" onClick={next} className="rounded-full bg-emerald-500 px-10 py-4 font-display text-3xl font-bold text-white shadow active:scale-95">
            Começar
          </button>
        </div>
      ) : null}

      {verse ? (
        <div className="space-y-5">
          <p className="text-center font-semibold text-muted-foreground">{verse.reference}</p>
          <div className="min-h-28 rounded-3xl border-4 border-dashed border-emerald-300 p-4 text-center font-serif text-2xl leading-relaxed dark:border-emerald-700">
            {answer.length === 0 ? <span className="text-base text-muted-foreground">Toque na primeira palavra</span> : answer.map((t) => t.word).join(" ")}
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {pool.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => pick(tile)}
                className="rounded-2xl border-4 border-emerald-300 bg-emerald-100 px-4 py-2 font-serif text-2xl text-emerald-950 shadow-sm active:scale-95 dark:border-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-50"
              >
                {tile.word}
              </button>
            ))}
          </div>
          {won ? <KidsCelebrate message="Muito bem!" onNext={next} /> : null}
        </div>
      ) : null}
    </KidsShell>
  );
}
