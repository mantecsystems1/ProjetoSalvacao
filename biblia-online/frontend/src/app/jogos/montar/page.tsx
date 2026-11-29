"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { GameShell } from "@/components/games/game-shell";
import { useGameVersion } from "@/components/games/use-game-version";
import { fetchVersePuzzle, formatRef, recordAttempt, type VersePuzzle } from "@/lib/games-api";
import { isCorrectOrder, newMemorizeItem, shuffleWords } from "@/lib/games";
import { readerPath } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useGamesStore } from "@/stores/games-store";

type Tile = { id: number; word: string };

const LEVELS = [
  { level: 1, label: "Fácil" },
  { level: 2, label: "Médio" },
  { level: 3, label: "Difícil" },
];

export default function VersePuzzlePage() {
  const { versions, version, setVersionCode } = useGameVersion();
  const upsertMemorize = useGamesStore((s) => s.upsertMemorize);
  const [level, setLevel] = useState(1);
  const [puzzle, setPuzzle] = useState<VersePuzzle | null>(null);
  const [pool, setPool] = useState<Tile[]>([]);
  const [answer, setAnswer] = useState<Tile[]>([]);
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useMutation({
    mutationFn: () => fetchVersePuzzle(version!.id, level),
    onSuccess: (data) => {
      setPuzzle(data);
      setPool(shuffleWords(data.words).map((word, id) => ({ id, word })));
      setAnswer([]);
      setResult(null);
      setSaved(false);
    },
  });

  function pick(tile: Tile) {
    if (result === "right") return;
    setPool((p) => p.filter((t) => t.id !== tile.id));
    setAnswer((a) => [...a, tile]);
    setResult(null);
  }

  function unpick(tile: Tile) {
    if (result === "right") return;
    setAnswer((a) => a.filter((t) => t.id !== tile.id));
    setPool((p) => [...p, tile]);
    setResult(null);
  }

  function check() {
    if (!puzzle) return;
    const ok = isCorrectOrder(answer.map((t) => t.word), puzzle.words);
    setResult(ok ? "right" : "wrong");
    if (ok) void recordAttempt("montar", 1, 1);
  }

  function saveToMemorize() {
    if (!puzzle) return;
    const ref = puzzle.reference;
    const id = `${ref.versionCode}:${ref.bookSlug}:${ref.chapterNumber}:${ref.verseNumber}`;
    upsertMemorize(newMemorizeItem(id, `${formatRef(ref)} (${ref.versionCode})`, puzzle.text, new Date()));
    setSaved(true);
  }

  return (
    <GameShell
      title="Montar o versículo"
      description="Toque nas palavras na ordem certa. Toque de novo numa palavra escolhida para devolvê-la."
      versions={versions}
      version={version}
      onVersionChange={setVersionCode}
    >
      <div className="flex flex-wrap items-center gap-2">
        {LEVELS.map((l) => (
          <Button key={l.level} size="sm" variant={level === l.level ? "default" : "outline"} onClick={() => setLevel(l.level)}>
            {l.label}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => load.mutate()} disabled={!version || load.isPending}>
          {puzzle ? "Outro versículo" : "Começar"}
        </Button>
      </div>

      {load.isError ? <p className="text-sm text-destructive">Não foi possível sortear um versículo agora.</p> : null}

      {puzzle ? (
        <div className="space-y-5">
          <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">{formatRef(puzzle.reference)}</p>

          <div
            aria-label="Sua resposta"
            className={cn(
              "min-h-24 rounded-2xl border-2 border-dashed p-4 font-serif text-lg leading-relaxed",
              result === "right" && "border-emerald-500 bg-emerald-500/10",
              result === "wrong" && "border-red-500 bg-red-500/5",
              result === null && "border-border",
            )}
          >
            {answer.length === 0 ? <span className="text-sm text-muted-foreground">As palavras escolhidas aparecem aqui.</span> : null}
            <span className="flex flex-wrap gap-2">
              {answer.map((tile) => (
                <button key={tile.id} type="button" onClick={() => unpick(tile)} className="rounded-lg bg-amber-500/15 px-2 py-1">
                  {tile.word}
                </button>
              ))}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {pool.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => pick(tile)}
                className="rounded-lg border border-border bg-card px-3 py-1.5 font-serif text-lg shadow-2xs hover:border-amber-500/50"
              >
                {tile.word}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {result !== "right" ? (
              <Button onClick={check} disabled={pool.length > 0}>
                Conferir
              </Button>
            ) : (
              <>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">Certinho!</span>
                <Button size="sm" variant="outline" onClick={saveToMemorize} disabled={saved}>
                  {saved ? "Na lista de memorização" : "Quero memorizar"}
                </Button>
                <Link
                  href={readerPath(puzzle.reference.versionCode, puzzle.reference.bookSlug, puzzle.reference.chapterNumber)}
                  className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                  Ler o capítulo
                </Link>
              </>
            )}
            {result === "wrong" ? <span className="text-sm text-red-600">Quase! Toque nas palavras para trocar de lugar.</span> : null}
          </div>
        </div>
      ) : null}
    </GameShell>
  );
}
