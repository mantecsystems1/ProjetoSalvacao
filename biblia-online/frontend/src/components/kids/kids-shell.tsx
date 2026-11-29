"use client";

import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { useGamesStore } from "@/stores/games-store";

/** Moldura do modo kids: letras grandes, botões grandes e o contador de estrelas. */
export function KidsShell({ title, back = "/kids", children }: { title: string; back?: string; children: React.ReactNode }) {
  const stars = useGamesStore((s) => s.kidsStars);

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 text-lg">
      <div className="flex items-center justify-between">
        <Link href={back} className="inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-base font-semibold">
          <ArrowLeft className="size-5" /> Voltar
        </Link>
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-4 py-2 font-display text-xl font-extrabold text-amber-700 dark:text-amber-300">
          <Star className="size-6 fill-amber-400 text-amber-500" aria-hidden />
          <span aria-label={`${stars} estrelas`}>{stars}</span>
        </span>
      </div>
      <h1 className="text-center font-display text-4xl font-extrabold tracking-tight">{title}</h1>
      {children}
    </div>
  );
}

/** Botão grande e colorido, fácil de tocar. */
export function KidsChoice({
  children,
  onClick,
  state = "idle",
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  state?: "idle" | "right" | "wrong";
  disabled?: boolean;
}) {
  const colors = {
    idle: "border-sky-300 bg-sky-100 text-sky-950 hover:bg-sky-200 dark:border-sky-700 dark:bg-sky-900/40 dark:text-sky-50",
    right: "border-emerald-500 bg-emerald-200 text-emerald-950 dark:bg-emerald-800/60 dark:text-emerald-50",
    wrong: "border-rose-300 bg-rose-100 text-rose-950 opacity-70 dark:bg-rose-900/40 dark:text-rose-50",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-3xl border-4 px-5 py-4 font-display text-2xl font-bold shadow-sm transition active:scale-95 ${colors[state]}`}
    >
      {children}
    </button>
  );
}

export function KidsCelebrate({ message, onNext }: { message: string; onNext: () => void }) {
  return (
    <div className="space-y-4 rounded-3xl border-4 border-amber-300 bg-amber-100 p-6 text-center text-amber-950 dark:border-amber-600 dark:bg-amber-900/40 dark:text-amber-50">
      <p className="flex items-center justify-center gap-2 font-display text-3xl font-extrabold">
        <Star className="size-8 fill-amber-400 text-amber-500" aria-hidden /> {message}
      </p>
      <button type="button" onClick={onNext} className="rounded-full bg-amber-500 px-8 py-3 font-display text-2xl font-bold text-white shadow active:scale-95">
        Mais um!
      </button>
    </div>
  );
}
