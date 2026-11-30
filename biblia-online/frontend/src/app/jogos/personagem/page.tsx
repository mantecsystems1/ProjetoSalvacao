"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GameShell } from "@/components/games/game-shell";
import { useGameVersion } from "@/components/games/use-game-version";
import { CHARACTERS, isCorrectGuess, pickCharacter, pointsForClue, type BibleCharacter } from "@/data/characters";
import { recordAttempt } from "@/lib/games-api";
import { readerPath } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useGamesStore } from "@/stores/games-store";

type Status = "playing" | "won" | "lost";

// Lista de nomes para sugerir enquanto a pessoa digita (todos os personagens, em ordem alfabética).
const NAME_SUGGESTIONS = [...CHARACTERS.map((c) => c.name)].sort((a, b) => a.localeCompare(b, "pt-BR"));

export default function MysteryCharacterPage() {
  const { versions, version, setVersionCode } = useGameVersion();
  const recent = useGamesStore((s) => s.recentCharacters);
  const markPlayed = useGamesStore((s) => s.markCharacterPlayed);

  const [character, setCharacter] = useState<BibleCharacter | null>(null);
  const [revealed, setRevealed] = useState(1);
  const [guess, setGuess] = useState("");
  const [wrongGuesses, setWrongGuesses] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("playing");
  const [total, setTotal] = useState({ points: 0, rounds: 0 });

  function start() {
    const next = pickCharacter(recent);
    setCharacter(next);
    setRevealed(1);
    setGuess("");
    setWrongGuesses([]);
    setStatus("playing");
  }

  function finish(won: boolean) {
    if (!character) return;
    const points = won ? pointsForClue(revealed - 1) : 0;
    setStatus(won ? "won" : "lost");
    setTotal((t) => ({ points: t.points + points, rounds: t.rounds + 1 }));
    markPlayed(character.id);
    void recordAttempt("personagem", points, 4);
  }

  function submitGuess() {
    if (!character || !guess.trim()) return;
    if (isCorrectGuess(guess, character)) {
      finish(true);
      return;
    }
    setWrongGuesses((w) => [...w, guess.trim()]);
    setGuess("");
    // Errou: mostra a próxima dica; sem dicas sobrando, a rodada acaba.
    if (revealed < 4) setRevealed((r) => r + 1);
    else finish(false);
  }

  const versionCode = version?.code ?? "ONBV";

  return (
    <GameShell
      title="Personagem misterioso"
      description="Descubra quem é pelas dicas. Cada erro revela uma dica nova; quanto menos dicas, mais pontos."
      versions={versions}
      version={version}
      onVersionChange={setVersionCode}
    >
      {total.rounds > 0 ? (
        <p className="text-sm text-muted-foreground">
          Nesta sessão: {total.points} ponto(s) em {total.rounds} rodada(s)
        </p>
      ) : null}

      {!character ? (
        <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-6 text-center">
          <p className="text-muted-foreground">
            São {CHARACTERS.length} personagens do Antigo e do Novo Testamento. Acertar na 1ª dica vale 4 pontos; na última, 1.
          </p>
          <Button onClick={start}>Começar</Button>
        </div>
      ) : (
        <div className="space-y-5">
          <ol className="space-y-2">
            {character.clues.slice(0, status === "playing" ? revealed : 4).map((clue, i) => (
              <li
                key={i}
                className={cn(
                  "rounded-xl border p-4",
                  i < revealed ? "border-amber-500/30 bg-amber-500/5" : "border-dashed border-border bg-card opacity-80",
                )}
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Dica {i + 1} · vale {pointsForClue(i)} ponto(s)
                </p>
                <p className="mt-1 font-serif text-lg">“{clue.text}”</p>
                {status !== "playing" ? (
                  <Link
                    href={`${readerPath(versionCode, clue.book, clue.chapter)}#v${clue.verse}`}
                    className="mt-1 inline-block text-xs text-muted-foreground underline-offset-4 hover:underline"
                  >
                    {clue.bookTitle} {clue.chapter}:{clue.verse}
                  </Link>
                ) : null}
              </li>
            ))}
          </ol>

          {status === "playing" ? (
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                submitGuess();
              }}
            >
              <label htmlFor="guess" className="text-sm font-medium">
                Quem sou eu?
              </label>
              <div className="flex gap-2">
                <Input
                  id="guess"
                  list="character-names"
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  autoComplete="off"
                  placeholder="Digite um nome"
                />
                <Button type="submit" disabled={!guess.trim()}>
                  Responder
                </Button>
              </div>
              <datalist id="character-names">
                {NAME_SUGGESTIONS.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
              {wrongGuesses.length > 0 ? (
                <p className="text-sm text-red-600">Não é: {wrongGuesses.join(", ")}</p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {revealed < 4 ? (
                  <Button type="button" variant="outline" size="sm" onClick={() => setRevealed((r) => r + 1)}>
                    Ver mais uma dica
                  </Button>
                ) : null}
                <Button type="button" variant="ghost" size="sm" onClick={() => finish(false)}>
                  Desistir
                </Button>
              </div>
            </form>
          ) : (
            <div
              className={cn(
                "space-y-3 rounded-2xl border p-5",
                status === "won" ? "border-emerald-500/50 bg-emerald-500/10" : "border-border bg-card",
              )}
            >
              <p className="font-display text-2xl font-bold">
                {status === "won" ? `Isso! Sou ${character.name}.` : `Era ${character.name}.`}
              </p>
              <p className="text-sm text-muted-foreground">
                {status === "won"
                  ? `Você acertou na ${revealed}ª dica e ganhou ${pointsForClue(revealed - 1)} ponto(s).`
                  : "Toque nas referências acima para ler a história."}
              </p>
              <Button onClick={start}>Próximo personagem</Button>
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
}
