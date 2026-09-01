import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookOpen, ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BookListItem } from "@/lib/types";
import { getPublicApiUrl } from "@/lib/env";
import { fetchVersionByCode } from "@/lib/server-api";

type Props = { params: Promise<{ versionCode: string }> };

async function fetchBooks(versionId: string): Promise<BookListItem[]> {
  try {
    const res = await fetch(`${getPublicApiUrl().replace(/\/$/, "")}/api/v1/versions/${versionId}/books`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 600 },
    });
    if (!res.ok) return [];
    return (await res.json()) as BookListItem[];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { versionCode } = await params;
  const v = await fetchVersionByCode(versionCode);
  return { title: v ? `Livros · ${v.name}` : "Livros da Bíblia" };
}

export default async function BooksPage({ params }: Props) {
  const { versionCode } = await params;
  const v = await fetchVersionByCode(versionCode);
  if (!v) notFound();

  const books = await fetchBooks(v.id);

  const oldTestament = books.filter((b) => b.canonicalNumber <= 39);
  const newTestament = books.filter((b) => b.canonicalNumber >= 40);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                {v.code}
              </span>
              <span className="text-xs text-muted-foreground">{v.name}</span>
            </div>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-foreground">
              Livros da Bíblia
            </h1>
          </div>

          <Link
            href="/livros"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-1.5 rounded-full border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10",
            )}
          >
            <ArrowLeft className="size-4" /> Trocar Versão
          </Link>
        </div>
      </header>

      {/* Antigo Testamento */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 border-b border-border/60 pb-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <BookOpen className="size-4" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">Antigo Testamento</h2>
            <p className="text-xs text-muted-foreground">39 livros</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {oldTestament.map((b) => (
            <Link
              key={b.id}
              href={`/read/${encodeURIComponent(versionCode)}/${encodeURIComponent(b.slug)}/1`}
              className="group flex items-center justify-between rounded-xl border border-border/80 bg-card p-3.5 shadow-2xs transition hover:-translate-y-0.5 hover:border-amber-500/40 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-bold text-muted-foreground group-hover:bg-amber-500/15 group-hover:text-amber-700 dark:group-hover:text-amber-300">
                  {b.canonicalNumber}
                </span>
                <span className="font-display text-base font-semibold text-foreground group-hover:text-amber-700 dark:group-hover:text-amber-400">
                  {b.title}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Novo Testamento */}
      <section className="space-y-4 pt-4">
        <div className="flex items-center gap-3 border-b border-border/60 pb-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <BookOpen className="size-4" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">Novo Testamento</h2>
            <p className="text-xs text-muted-foreground">27 livros</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {newTestament.map((b) => (
            <Link
              key={b.id}
              href={`/read/${encodeURIComponent(versionCode)}/${encodeURIComponent(b.slug)}/1`}
              className="group flex items-center justify-between rounded-xl border border-border/80 bg-card p-3.5 shadow-2xs transition hover:-translate-y-0.5 hover:border-amber-500/40 hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-bold text-muted-foreground group-hover:bg-amber-500/15 group-hover:text-amber-700 dark:group-hover:text-amber-300">
                  {b.canonicalNumber}
                </span>
                <span className="font-display text-base font-semibold text-foreground group-hover:text-amber-700 dark:group-hover:text-amber-400">
                  {b.title}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

