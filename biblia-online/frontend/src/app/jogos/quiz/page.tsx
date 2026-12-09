"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { GameShell } from "@/components/games/game-shell";
import { useGameVersion } from "@/components/games/use-game-version";
import { fetchQuiz, formatRef, recordAttempt, type Quiz } from "@/lib/games-api";
import { readerPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

export default function QuizPage() {
  const { versions, version, setVersionCode } = useGameVersion();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const start = useMutation({
    mutationFn: () => fetchQuiz(version!.id, 10),
    onSuccess: (data) => {
      setQuiz(data);
      setIndex(0);
      setPicked(null);
      setScore(0);
    },
  });

  const question = quiz?.questions[index];
  const finished = quiz !== null && index >= quiz.questions.length;

  function choose(option: number) {
    if (picked !== null || !question) return;
    setPicked(option);
    if (option === question.correctIndex) setScore((s) => s + 1);
  }

  function next() {
    if (!quiz) return;
    const nextIndex = index + 1;
    setIndex(nextIndex);
    setPicked(null);
    if (nextIndex >= quiz.questions.length) void recordAttempt("quiz", score, quiz.questions.length);
  }

  return (
    <GameShell
      title="Quiz bíblico"
      description="Descubra de qual livro é o versículo ou qual palavra o completa."
      versions={versions}
      version={version}
      onVersionChange={setVersionCode}
    >
      {!quiz || finished ? (
        <div className="space-y-4 rounded-2xl border border-border/80 bg-card p-6 text-center">
          {finished ? (
            <>
              <p className="font-display text-5xl font-extrabold text-amber-700 dark:text-amber-400">
                {score}/{quiz!.questions.length}
              </p>
              <p className="text-muted-foreground">{score === quiz!.questions.length ? "Perfeito!" : "Bom trabalho! Que tal mais uma rodada?"}</p>
            </>
          ) : (
            <p className="text-muted-foreground">São 10 perguntas, uma de cada vez.</p>
          )}
          <Button onClick={() => start.mutate()} disabled={!version || start.isPending}>
            {start.isPending ? "Preparando..." : finished ? "Jogar de novo" : "Começar"}
          </Button>
          {start.isError ? <p className="text-sm text-destructive">Não foi possível montar o quiz agora. Tente de novo.</p> : null}
        </div>
      ) : question ? (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Pergunta {index + 1} de {quiz.questions.length}
            </span>
            <span>{score} acerto(s)</span>
          </div>

          <div className="space-y-3 rounded-2xl border border-border/80 bg-card p-5">
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">{question.prompt}</p>
            <blockquote className="font-serif text-lg leading-relaxed">“{question.text}”</blockquote>
          </div>

          <ul className="grid gap-2 sm:grid-cols-2">
            {question.options.map((option, i) => {
              const isAnswer = i === question.correctIndex;
              const state = picked === null ? "idle" : isAnswer ? "right" : i === picked ? "wrong" : "idle";
              return (
                <li key={option}>
                  <button
                    type="button"
                    onClick={() => choose(i)}
                    disabled={picked !== null}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left font-medium transition",
                      state === "idle" && "border-border bg-background hover:border-amber-500/50",
                      state === "right" && "border-emerald-500 bg-emerald-500/10",
                      state === "wrong" && "border-red-500 bg-red-500/10",
                    )}
                  >
                    {option}
                    {state === "right" ? <Check className="size-4 text-emerald-600" /> : null}
                    {state === "wrong" ? <X className="size-4 text-red-600" /> : null}
                  </button>
                </li>
              );
            })}
          </ul>

          {picked !== null ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href={readerPath(question.reference.versionCode, question.reference.bookSlug, question.reference.chapterNumber)}
                className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                target="_blank"
              >
                Ler {formatRef(question.reference)}
              </Link>
              <Button onClick={next}>{index + 1 < quiz.questions.length ? "Próxima" : "Ver resultado"}</Button>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="text-center text-xs text-muted-foreground">
        <Link href="/conquistas" className={cn(buttonVariants({ variant: "link", size: "sm" }))}>
          Ver minhas conquistas
        </Link>
      </p>
    </GameShell>
  );
}
