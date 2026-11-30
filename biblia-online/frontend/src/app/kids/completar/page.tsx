"use client";

import { useState } from "react";
import { KidsCelebrate, KidsChoice, KidsShell } from "@/components/kids/kids-shell";
import { useKidsVerses, type LoadedKidsVerse } from "@/components/kids/use-kids-verses";
import { buildFillBlank, type FillBlankRound } from "@/lib/kids";
import { useGamesStore } from "@/stores/games-store";

export default function KidsFillBlankPage() {
  const verses = useKidsVerses();
  const addStar = useGamesStore((s) => s.addKidsStar);
  const [current, setCurrent] = useState<{ verse: LoadedKidsVerse; round: FillBlankRound } | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [won, setWon] = useState(false);

  function next() {
    const all = verses.data ?? [];
    const candidates = all
      .filter((v) => v.reference !== current?.verse.reference)
      .sort(() => Math.random() - 0.5);
    for (const verse of candidates) {
      const others = all.filter((v) => v !== verse).flatMap((v) => v.text.split(/\s+/));
      const round = buildFillBlank(verse.text, others);
      if (round) {
        setCurrent({ verse, round });
        setWrong([]);
        setWon(false);
        return;
      }
    }
  }

  function choose(word: string) {
    if (!current || won) return;
    if (word === current.round.answer) {
      setWon(true);
      addStar();
    } else {
      setWrong((w) => [...w, word]);
    }
  }

  return (
    <KidsShell title="Complete o versículo">
      {verses.isLoading ? <p className="text-center">Carregando...</p> : null}
      {verses.isError ? <p className="text-center">Não foi possível carregar os versículos agora.</p> : null}

      {!current && verses.data && verses.data.length > 0 ? (
        <div className="text-center">
          <button type="button" onClick={next} className="rounded-full bg-amber-500 px-10 py-4 font-display text-3xl font-bold text-white shadow active:scale-95">
            Começar
          </button>
        </div>
      ) : null}

      {current ? (
        <div className="space-y-5">
          <div className="space-y-2 rounded-3xl bg-muted p-5 text-center">
            <p className="font-serif text-2xl leading-relaxed">
              “{won ? current.round.display.replace("____", current.round.answer) : current.round.display}”
            </p>
            <p className="text-base text-muted-foreground">{current.verse.reference}</p>
          </div>
          <div className="grid gap-3">
            {current.round.options.map((word) => (
              <KidsChoice
                key={word}
                onClick={() => choose(word)}
                disabled={won || wrong.includes(word)}
                state={won && word === current.round.answer ? "right" : wrong.includes(word) ? "wrong" : "idle"}
              >
                {word}
              </KidsChoice>
            ))}
          </div>
          {wrong.length > 0 && !won ? <p className="text-center text-xl">Quase! Tente outra vez.</p> : null}
          {won ? <KidsCelebrate message="Acertou!" onNext={next} /> : null}
        </div>
      ) : null}
    </KidsShell>
  );
}
