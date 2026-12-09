"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Flame, Lock, Trophy } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { fetchAchievements } from "@/lib/games-api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export default function AchievementsPage() {
  const token = useAuthStore((s) => s.token);
  const achievements = useQuery({ queryKey: ["me", "achievements"], queryFn: fetchAchievements, enabled: !!token });

  if (!token) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-20 text-center">
        <Trophy className="mx-auto size-10 text-amber-600" />
        <h1 className="font-display text-3xl font-extrabold">Conquistas</h1>
        <p className="text-muted-foreground">Entre na sua conta para ganhar medalhas por leitura, jogos e dias seguidos.</p>
        <Link href="/login" className={buttonVariants()}>
          Entrar
        </Link>
      </div>
    );
  }

  const data = achievements.data;
  const done = data?.items.filter((i) => i.achieved).length ?? 0;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Conquistas</h1>
          {data ? (
            <p className="text-muted-foreground">
              {done} de {data.items.length} conquistadas
            </p>
          ) : null}
        </div>
        {data ? (
          <div className="flex items-center gap-2 rounded-2xl bg-amber-500/15 px-4 py-2 text-amber-800 dark:text-amber-300">
            <Flame className="size-5" />
            <span className="font-display text-2xl font-extrabold">{data.streakDays}</span>
            <span className="text-sm">dia(s) seguidos</span>
          </div>
        ) : null}
      </header>

      {achievements.isLoading ? <p className="text-muted-foreground">Carregando...</p> : null}
      {achievements.isError ? <p className="text-destructive">Não foi possível carregar as conquistas.</p> : null}

      <ul className="grid gap-3 sm:grid-cols-2">
        {data?.items.map((item) => (
          <li
            key={item.code}
            className={cn(
              "space-y-3 rounded-2xl border p-4",
              item.achieved ? "border-amber-500/50 bg-amber-500/10" : "border-border/80 bg-card",
            )}
          >
            <div className="flex items-center gap-3">
              {item.achieved ? <Trophy className="size-5 text-amber-600" /> : <Lock className="size-5 text-muted-foreground" />}
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={item.progress}
              aria-valuemin={0}
              aria-valuemax={item.goal}
              aria-label={`${item.title}: ${item.progress} de ${item.goal}`}
            >
              <div className="h-full rounded-full bg-amber-500" style={{ width: `${(item.progress / item.goal) * 100}%` }} />
            </div>
            <p className="text-right text-xs text-muted-foreground">
              {item.progress}/{item.goal}
            </p>
          </li>
        ))}
      </ul>

      <p className="text-center">
        <Link href="/jogos" className={buttonVariants({ variant: "outline" })}>
          Ir para os jogos
        </Link>
      </p>
    </div>
  );
}
