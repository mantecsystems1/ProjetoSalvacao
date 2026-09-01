import Link from "next/link";
import type { Metadata } from "next";
import { BookOpen, Search, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { BibleVersion } from "@/lib/types";
import { getPublicApiUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export const revalidate = 3600;

async function fetchVersions(): Promise<BibleVersion[]> {
  try {
    const res = await fetch(`${getPublicApiUrl().replace(/\/$/, "")}/api/v1/versions`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 600 },
    });
    if (!res.ok) return [];
    return (await res.json()) as BibleVersion[];
  } catch {
    return [];
  }
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Abrir Bíblia · Versões Disponíveis" };
}

export default async function BooksIndexPage() {
  const versions = await fetchVersions();

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <header className="space-y-4 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-300">
          <Sparkles className="size-3.5" /> Múltiplas Versões
        </div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Selecione a Versão para Leitura
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed">
          Escolha a tradução de sua preferência para explorar os 66 livros da Bíblia Sagrada capítulo a capítulo.
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {versions.map((version) => (
          <Card
            key={version.id}
            className="group relative overflow-hidden border-amber-500/20 bg-card/80 transition hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-lg backdrop-blur-sm"
          >
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-700 ring-1 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300">
                  {version.code}
                </span>
                {version.licenseName && (
                  <span className="text-xs text-muted-foreground">{version.licenseName}</span>
                )}
              </div>
              <CardTitle className="font-display text-2xl font-bold text-foreground">
                {version.name}
              </CardTitle>
              <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                {version.description ?? `Tradução bíblica no código ${version.code}.`}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/livros/${encodeURIComponent(version.code)}`}
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "gap-2 rounded-full bg-amber-600 font-semibold text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600",
                )}
              >
                <BookOpen className="size-4" /> Abrir Livros
              </Link>
              <Link
                href={`/buscar?version=${encodeURIComponent(version.code)}`}
                className={cn(
                  buttonVariants({ size: "sm", variant: "outline" }),
                  "gap-2 rounded-full border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10",
                )}
              >
                <Search className="size-4" /> Pesquisar
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
