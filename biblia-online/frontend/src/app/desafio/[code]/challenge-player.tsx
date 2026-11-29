"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Crown, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ShareChallenge } from "@/components/games/share-challenge";
import {
  challengePath,
  fetchChallenge,
  fetchRanking,
  submitChallenge,
  type ChallengePlay,
  type ChallengeResult,
} from "@/lib/challenges-api";
import { formatRef } from "@/lib/games-api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export function ChallengePlayer({ code }: { code: string }) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();
  const challenge = useQuery({ queryKey: ["challenge", code, !!token], queryFn: () => fetchChallenge(code), retry: false });
  const [playing, setPlaying] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<ChallengeResult | null>(null);

  const submit = useMutation({
    mutationFn: (all: number[]) => submitChallenge(code, all),
    onSuccess: (r) => {
      setResult(r);
      setPlaying(false);
      void queryClient.invalidateQueries({ queryKey: ["challenge-ranking", code] });
    },
  });

  if (challenge.isLoading) return <Frame><p className="text-muted-foreground">Carregando o desafio...</p></Frame>;
  if (challenge.isError || !challenge.data)
    return (
      <Frame>
        <h1 className="font-display text-3xl font-extrabold">Desafio não encontrado</h1>
        <p className="text-muted-foreground">Confira se o link está completo.</p>
        <Link href="/jogos/desafio" className={buttonVariants()}>
          Criar um desafio
        </Link>
      </Frame>
    );

  const data = challenge.data;
  const { summary, questions } = data;
  const finalResult = result ?? data.myResult;

  function choose(option: number) {
    const next = [...answers, option];
    setAnswers(next);
    if (next.length === questions.length) submit.mutate(next);
  }

  if (playing && !finalResult) {
    const index = Math.min(answers.length, questions.length - 1);
    const q = questions[index];
    return (
      <Frame>
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{summary.title}</span>
          <span>
            {Math.min(answers.length + 1, questions.length)} de {questions.length}
          </span>
        </div>
        <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-5">
          <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">{q.prompt}</p>
          <blockquote className="font-serif text-lg leading-relaxed">“{q.text}”</blockquote>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {q.options.map((option, i) => (
            <li key={option}>
              <button
                type="button"
                disabled={submit.isPending}
                onClick={() => choose(i)}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-left font-medium transition hover:border-amber-500/50"
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground">As respostas certas aparecem no final.</p>
        {submit.isPending ? <p className="text-sm text-muted-foreground">Enviando suas respostas...</p> : null}
        {submit.isError ? (
          <div className="space-y-2">
            <p className="text-sm text-destructive">Não foi possível enviar. Verifique a conexão.</p>
            <Button size="sm" onClick={() => submit.mutate(answers)}>
              Tentar de novo
            </Button>
          </div>
        ) : null}
      </Frame>
    );
  }

  return (
    <Frame>
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">Desafio bíblico</p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">{summary.title}</h1>
        <p className="text-muted-foreground">
          Criado por {summary.createdBy} · {summary.questionCount} perguntas · {summary.versionName}
        </p>
      </header>

      {finalResult ? (
        <ResultView data={data} result={finalResult} />
      ) : summary.isExpired ? (
        <p className="rounded-2xl border border-border p-4 text-muted-foreground">Este desafio já terminou. Veja como ficou o ranking.</p>
      ) : !token ? (
        <div className="space-y-3 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-6">
          <p>Entre na sua conta para responder e aparecer no ranking. Leva menos de um minuto.</p>
          <Link href={`/login?next=${encodeURIComponent(challengePath(code))}`} className={buttonVariants()}>
            Entrar e jogar
          </Link>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-6">
          <p>Você tem uma chance só. Leia com atenção e boa sorte!</p>
          <Button
            onClick={() => {
              setAnswers([]);
              setPlaying(true);
            }}
          >
            Começar
          </Button>
        </div>
      )}

      <Ranking code={code} />

      <section className="space-y-2 rounded-2xl border border-border/80 bg-card p-4">
        <p className="text-sm font-semibold">Chame mais gente</p>
        <ShareChallenge summary={summary} />
      </section>

      <p className="text-center text-sm">
        <Link href="/jogos/desafio" className="text-muted-foreground underline-offset-4 hover:underline">
          Criar meu próprio desafio
        </Link>
      </p>
    </Frame>
  );
}

function ResultView({ data, result }: { data: ChallengePlay; result: ChallengeResult }) {
  const hasAnswers = result.answers.length === data.questions.length;
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-6 text-center">
        <p className="font-display text-5xl font-extrabold text-amber-700 dark:text-amber-400">
          {result.score}/{result.total}
        </p>
        <p className="text-muted-foreground">Você ficou em {result.position}º lugar.</p>
      </div>

      <details className="rounded-2xl border border-border/80 bg-card p-4" open={hasAnswers}>
        <summary className="cursor-pointer font-semibold">Ver as respostas</summary>
        <ol className="mt-3 space-y-3">
          {data.questions.map((q, i) => {
            const correct = result.correctIndexes[i];
            const mine = hasAnswers ? result.answers[i] : undefined;
            const right = mine === correct;
            return (
              <li key={q.number} className="space-y-1 text-sm">
                <p className="font-serif">“{q.text}”</p>
                <p className="flex items-center gap-1.5">
                  {mine === undefined ? null : right ? <Check className="size-4 text-emerald-600" /> : <X className="size-4 text-red-600" />}
                  <span>
                    Resposta: <strong>{q.options[correct]}</strong>
                    {mine !== undefined && !right ? <> · você marcou {q.options[mine]}</> : null}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">{formatRef(q.reference)}</p>
              </li>
            );
          })}
        </ol>
      </details>
    </div>
  );
}

function Ranking({ code }: { code: string }) {
  const ranking = useQuery({ queryKey: ["challenge-ranking", code], queryFn: () => fetchRanking(code), refetchInterval: 30_000 });
  if (!ranking.data) return null;

  return (
    <section className="space-y-3">
      <h2 className="font-display text-lg font-bold">Ranking</h2>
      {ranking.data.length === 0 ? (
        <p className="text-sm text-muted-foreground">Ninguém respondeu ainda. Seja o primeiro!</p>
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-border/80 bg-card">
          {ranking.data.map((r) => (
            <li key={`${r.position}-${r.displayName}`} className={cn("flex items-center gap-3 px-4 py-2.5", r.isMe && "bg-amber-500/10")}>
              <span className="w-6 text-right font-display font-bold text-muted-foreground">{r.position}</span>
              {r.position === 1 ? <Crown className="size-4 text-amber-500" /> : <span className="w-4" />}
              <span className="flex-1 truncate font-medium">
                {r.displayName}
                {r.isMe ? " (você)" : ""}
              </span>
              <span className="font-semibold">
                {r.score}/{r.total}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">{children}</div>;
}
