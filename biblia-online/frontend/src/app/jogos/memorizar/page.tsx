"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { GameShell } from "@/components/games/game-shell";
import { useGameVersion } from "@/components/games/use-game-version";
import { fetchVersePuzzle, formatRef, recordAttempt } from "@/lib/games-api";
import { isDue, maskWords, newMemorizeItem, recallScore, RECALL_PASS, reviewItem, type MemorizeItem } from "@/lib/games";
import { useGamesStore } from "@/stores/games-store";

// Cada rodada esconde mais palavras; na última, a pessoa escreve o versículo de memória.
const ROUNDS = [0, 0.3, 0.6, 1];

function nextReviewLabel(item: MemorizeItem, now: Date) {
  if (item.memorized) return "Memorizado";
  if (isDue(item, now)) return "Revisar hoje";
  const days = Math.ceil((Date.parse(item.dueAt) - now.getTime()) / 86_400_000);
  return `Revisar em ${days} dia(s)`;
}

export default function MemorizePage() {
  const { versions, version, setVersionCode } = useGameVersion();
  const items = useGamesStore((s) => s.memorize);
  const upsert = useGamesStore((s) => s.upsertMemorize);
  const remove = useGamesStore((s) => s.removeMemorize);

  const [now, setNow] = useState<Date | null>(null);
  const [active, setActive] = useState<MemorizeItem | null>(null);
  const [round, setRound] = useState(0);
  const [typed, setTyped] = useState("");
  const [outcome, setOutcome] = useState<{ passed: boolean; score: number } | null>(null);

  // A data só é lida no navegador, para não divergir entre servidor e cliente.
  useEffect(() => setNow(new Date()), []);

  const due = useMemo(() => (now ? items.filter((i) => isDue(i, now)) : []), [items, now]);

  const add = useMutation({
    mutationFn: () => fetchVersePuzzle(version!.id, 1),
    onSuccess: (p) => {
      const ref = p.reference;
      const id = `${ref.versionCode}:${ref.bookSlug}:${ref.chapterNumber}:${ref.verseNumber}`;
      upsert(newMemorizeItem(id, `${formatRef(ref)} (${ref.versionCode})`, p.text, new Date()));
    },
  });

  function open(item: MemorizeItem) {
    setActive(item);
    setRound(0);
    setTyped("");
    setOutcome(null);
  }

  function finish() {
    if (!active) return;
    const score = recallScore(active.text, typed);
    const passed = score >= RECALL_PASS;
    const updated = reviewItem(active, passed, new Date());
    upsert(updated);
    setOutcome({ passed, score });
    if (updated.memorized && !active.memorized) void recordAttempt("memorizar", 1, 1);
    setNow(new Date());
  }

  const lastRound = round === ROUNDS.length - 1;

  return (
    <GameShell
      title="Memorizar"
      description="Leia, recite com lacunas e escreva de memória. O versículo volta para revisão em 1, 3, 7 e 14 dias."
      versions={versions}
      version={version}
      onVersionChange={setVersionCode}
    >
      {active ? (
        <div className="space-y-5 rounded-2xl border border-border/80 bg-card p-5">
          <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">{active.reference}</p>

          {!lastRound ? (
            <>
              <p className="font-serif text-lg leading-relaxed">{maskWords(active.text, ROUNDS[round])}</p>
              <p className="text-sm text-muted-foreground">
                {round === 0 ? "Leia com calma, em voz alta se puder." : "Recite completando as lacunas."}
              </p>
              <Button onClick={() => setRound((r) => r + 1)}>{round + 2 === ROUNDS.length ? "Escrever de memória" : "Esconder mais palavras"}</Button>
            </>
          ) : outcome ? (
            <div className="space-y-3">
              <p className={outcome.passed ? "font-semibold text-emerald-700 dark:text-emerald-400" : "font-semibold text-red-600"}>
                {outcome.passed ? "Muito bem!" : "Ainda não. Amanhã tem revisão."} Você acertou {Math.round(outcome.score * 100)}% das palavras.
              </p>
              <p className="font-serif text-lg leading-relaxed">{active.text}</p>
              <Button variant="outline" onClick={() => setActive(null)}>
                Voltar à lista
              </Button>
            </div>
          ) : (
            <>
              <label htmlFor="recall" className="text-sm text-muted-foreground">
                Escreva o versículo de memória:
              </label>
              <textarea
                id="recall"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                rows={4}
                className="w-full rounded-xl border border-border bg-background p-3 font-serif text-lg"
              />
              <Button onClick={finish} disabled={typed.trim().length === 0}>
                Conferir
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => add.mutate()} disabled={!version || add.isPending}>
              {add.isPending ? "Sorteando..." : "Sortear um versículo"}
            </Button>
            <span className="text-sm text-muted-foreground">
              {due.length > 0 ? `${due.length} para revisar hoje` : "Nada para revisar hoje"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Também dá para guardar um versículo direto do jogo de montar. A lista fica salva neste aparelho.
          </p>

          {items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-6 text-center text-muted-foreground">Nenhum versículo ainda.</p>
          ) : (
            <ul className="space-y-2">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-card p-3">
                  <button type="button" onClick={() => open(item)} className="text-left">
                    <span className="block font-semibold">{item.reference}</span>
                    <span className="block text-xs text-muted-foreground">{now ? nextReviewLabel(item, now) : ""}</span>
                  </button>
                  <Button size="sm" variant="ghost" onClick={() => remove(item.id)} aria-label={`Remover ${item.reference}`}>
                    Remover
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </GameShell>
  );
}
