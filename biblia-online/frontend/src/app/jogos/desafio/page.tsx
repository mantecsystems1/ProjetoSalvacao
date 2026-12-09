"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GameShell } from "@/components/games/game-shell";
import { ShareChallenge } from "@/components/games/share-challenge";
import { useGameVersion } from "@/components/games/use-game-version";
import { challengePath, createChallenge, fetchMyChallenges, type ChallengeSummary } from "@/lib/challenges-api";
import { useAuthStore } from "@/stores/auth-store";

export default function CreateChallengePage() {
  const token = useAuthStore((s) => s.token);
  const { versions, version, setVersionCode } = useGameVersion();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [created, setCreated] = useState<ChallengeSummary | null>(null);

  const mine = useQuery({ queryKey: ["me", "challenges"], queryFn: fetchMyChallenges, enabled: !!token });

  const create = useMutation({
    mutationFn: () => createChallenge(version!.id, title),
    onSuccess: (summary) => {
      setCreated(summary);
      setTitle("");
      void queryClient.invalidateQueries({ queryKey: ["me", "challenges"] });
    },
  });

  return (
    <GameShell
      title="Desafio entre amigos"
      description="Crie um quiz, mande o link para a família, a célula ou a turma e veja quem acerta mais. Todo mundo responde as mesmas perguntas."
      versions={versions}
      version={version}
      onVersionChange={setVersionCode}
    >
      {!token ? (
        <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-6 text-center">
          <p className="text-muted-foreground">Entre na sua conta para criar um desafio e aparecer no ranking.</p>
          <Link href={`/login?next=${encodeURIComponent("/jogos/desafio")}`} className={buttonVariants()}>
            Entrar
          </Link>
        </div>
      ) : created ? (
        <div className="space-y-4 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-6">
          <p className="font-display text-xl font-bold">“{created.title}” está pronto!</p>
          <p className="text-sm text-muted-foreground">
            {created.questionCount} perguntas em {created.versionName}. O link vale por 30 dias.
          </p>
          <ShareChallenge summary={created} />
          <div className="flex flex-wrap gap-2">
            <Link href={challengePath(created.code)} className={buttonVariants()}>
              Jogar agora
            </Link>
            <Button variant="outline" onClick={() => setCreated(null)}>
              Criar outro
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="space-y-4 rounded-2xl border border-border/80 bg-card p-6"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          <label className="block space-y-2">
            <span className="text-sm font-medium">Nome do desafio (opcional)</span>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Ex.: Desafio da célula de quinta" />
          </label>
          <Button type="submit" disabled={!version || create.isPending}>
            {create.isPending ? "Criando..." : "Criar desafio com 10 perguntas"}
          </Button>
          {create.isError ? <p className="text-sm text-destructive">Não foi possível criar o desafio agora.</p> : null}
        </form>
      )}

      {token && mine.data && mine.data.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold">Meus desafios</h2>
          <ul className="space-y-2">
            {mine.data.map((c) => (
              <li key={c.code}>
                <Link
                  href={challengePath(c.code)}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-card p-3 hover:border-amber-500/40"
                >
                  <span>
                    <span className="block font-semibold">{c.title}</span>
                    <span className="block text-xs text-muted-foreground">
                      {c.participants} participante(s) · {c.versionCode} · {c.isExpired ? "encerrado" : "aberto"}
                    </span>
                  </span>
                  <span className="text-sm text-muted-foreground">Ranking →</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </GameShell>
  );
}
