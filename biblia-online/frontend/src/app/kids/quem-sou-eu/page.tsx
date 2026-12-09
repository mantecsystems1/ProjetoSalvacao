"use client";

import { useState } from "react";
import { KidsCelebrate, KidsChoice, KidsShell } from "@/components/kids/kids-shell";
import { buildCharacterRound, KIDS_CHARACTERS, type CharacterRound } from "@/lib/kids";
import { useGamesStore } from "@/stores/games-store";

function newRound(previousId?: string): CharacterRound {
  const pool = KIDS_CHARACTERS.filter((c) => c.id !== previousId);
  return buildCharacterRound(pool[Math.floor(Math.random() * pool.length)]);
}

export default function KidsWhoAmIPage() {
  const addStar = useGamesStore((s) => s.addKidsStar);
  // Sorteio só no navegador, para o servidor e o cliente não mostrarem personagens diferentes.
  const [round, setRound] = useState<CharacterRound | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [won, setWon] = useState(false);

  function next() {
    setRound((r) => newRound(r?.character.id));
    setWrong([]);
    setWon(false);
  }

  function choose(name: string) {
    if (!round || won) return;
    if (name === round.character.name) {
      setWon(true);
      addStar();
    } else {
      // Errou: só marca a opção; a criança tenta de novo até acertar.
      setWrong((w) => [...w, name]);
    }
  }

  return (
    <KidsShell title="Quem sou eu?">
      {!round ? (
        <div className="text-center">
          <button type="button" onClick={next} className="rounded-full bg-sky-500 px-10 py-4 font-display text-3xl font-bold text-white shadow active:scale-95">
            Começar
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          <ul className="space-y-3">
            {round.clues.map((clue) => (
              <li key={clue} className="rounded-3xl bg-muted p-5 text-center font-serif text-2xl leading-snug">
                “{clue}”
              </li>
            ))}
          </ul>

          <div className="grid gap-3">
            {round.options.map((name) => (
              <KidsChoice
                key={name}
                onClick={() => choose(name)}
                disabled={won || wrong.includes(name)}
                state={won && name === round.character.name ? "right" : wrong.includes(name) ? "wrong" : "idle"}
              >
                {name}
              </KidsChoice>
            ))}
          </div>

          {wrong.length > 0 && !won ? <p className="text-center text-xl">Quase! Tente outra vez.</p> : null}
          {won ? <KidsCelebrate message={`Isso! Sou ${round.character.name}!`} onNext={next} /> : null}
        </div>
      )}
    </KidsShell>
  );
}
