"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Search, Sparkles, BookOpen } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api-client";
import type { BibleVersion, SearchResult } from "@/lib/types";
import { splitMarked } from "@/lib/highlight";

const PAGE_SIZE = 12;

async function fetchVersions(): Promise<BibleVersion[]> {
  const res = await api.get<BibleVersion[]>("/versions");
  return res.data;
}

async function searchVerses(q: string, versionId?: string, page = 1, pageSize = PAGE_SIZE): Promise<SearchResult> {
  const res = await api.get<SearchResult>("/search", {
    params: {
      q,
      versionId,
      page,
      pageSize,
    },
  });
  return res.data;
}

function buildHighlightPattern(query: string) {
  const normalized = query
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  if (normalized.length === 0)
    return null;

  return new RegExp(`(${normalized.map((term) => term).join("|")})`, "gi");
}

function highlightText(text: string, query: string) {
  const pattern = buildHighlightPattern(query);
  if (!pattern)
    return text;

  const safePattern = new RegExp(pattern.source, pattern.flags.replace(/g/g, ""));
  return text.split(pattern).map((part, index) => {
    if (safePattern.test(part)) {
      return (
        <mark key={index} className="rounded-md bg-amber-500/25 px-1 py-0.5 font-semibold text-amber-900 dark:bg-amber-400/30 dark:text-amber-200">
          {part}
        </mark>
      );
    }

    return part;
  });
}

export default function BuscarPage() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [versionId, setVersionId] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);

  const quickSearchTerms = ["João 3:16", "Salmos 23", "Amor", "Fé", "Esperança", "Graça", "Paz"];

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, versionId]);

  const versionsQuery = useQuery({ queryKey: ["versions"], queryFn: fetchVersions });

  const enabled = debouncedQuery.trim().length >= 2;
  const searchQuery = useQuery({
    queryKey: ["search", debouncedQuery, versionId, page],
    queryFn: () => searchVerses(debouncedQuery.trim(), versionId, page, PAGE_SIZE),
    enabled,
  });

  const result = searchQuery.data;
  const hits = result?.items ?? [];
  const hasMore = result?.hasMore ?? false;
  const searchUnavailable = result?.isAvailable === false;

  const selectedVersion = useMemo(() => {
    const versions = versionsQuery.data ?? [];
    return versions.find((version) => version.id === versionId);
  }, [versionsQuery.data, versionId]);

  const versionOptions = useMemo(() => {
    const versions = versionsQuery.data ?? [];
    return versions.map((version) => (
      <option key={version.id} value={version.id}>
        {version.name} ({version.code})
      </option>
    ));
  }, [versionsQuery.data]);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-300">
          <Search className="size-3.5" /> Busca Bíblica
        </div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Pesquisa Instantânea de Versículos
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Pesquise por palavras-chave, frases marcantes ou referências diretas em tempo real.
        </p>
      </header>

      {/* Search Input Card */}
      <Card className="border-amber-500/25 bg-card/80 shadow-md backdrop-blur-sm">
        <CardHeader className="pb-4">
          <CardTitle className="font-display text-2xl font-bold">O que você está procurando?</CardTitle>
          <CardDescription>Digite ao menos 2 caracteres ou escolha um termo popular.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
            <div className="space-y-2">
              <Label htmlFor="q" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Termo ou Referência</Label>
              <div className="relative">
                <Input
                  id="q"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Ex.: amor, salmo 91, João 3:16..."
                  className="h-11 rounded-xl border-amber-500/30 pl-4 pr-10 text-base shadow-2xs focus-visible:ring-amber-500"
                />
                <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-amber-600 dark:text-amber-400">
                  <Search className="size-5" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="version" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Versão da Bíblia</Label>
              <select
                id="version"
                className="h-11 w-full rounded-xl border border-amber-500/30 bg-background px-3 text-sm font-medium text-foreground focus:ring-1 focus:ring-amber-500"
                value={versionId ?? ""}
                onChange={(event) => setVersionId(event.target.value || undefined)}
              >
                <option value="">Todas as versões</option>
                {versionOptions}
              </select>
            </div>
          </div>

          {/* Quick Search Chips */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-muted-foreground">Sugestões de busca:</span>
            <div className="flex flex-wrap gap-2">
              {quickSearchTerms.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded-full border border-amber-500/20 bg-amber-500/5 px-3 py-1 text-xs font-medium text-amber-800 transition hover:bg-amber-500/15 dark:text-amber-300"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border/50">
            <Button
              type="button"
              disabled={!enabled || searchQuery.isFetching}
              onClick={() => searchQuery.refetch()}
              className="rounded-full bg-amber-600 font-semibold text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 px-6"
            >
              {searchQuery.isFetching ? "Buscando..." : "Buscar agora"}
            </Button>

            {selectedVersion && (
              <Link
                href={`/livros/${encodeURIComponent(selectedVersion.code)}`}
                className={cn(buttonVariants({ size: "sm", variant: "outline" }), "gap-1.5 rounded-full border-amber-500/30")}
              >
                <BookOpen className="size-4" /> Abrir Bíblia Completa
              </Link>
            )}

            <p className="ml-auto text-xs font-medium text-muted-foreground">
              {!enabled
                ? "Digite ao menos 2 caracteres"
                : searchQuery.isFetching
                ? "Pesquisando..."
                : `Página ${page}${hasMore ? "+" : ""}`}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-4">
        {searchQuery.isError || searchUnavailable ? (
          <Card className="border-red-500/30 bg-red-500/5 p-4 text-red-600">
            <CardContent className="p-0 text-sm">
              {searchUnavailable
                ? result?.message ?? "Busca temporariamente indisponível."
                : "Erro ao buscar. Confira a conexão com a API ou tente novamente."}
            </CardContent>
          </Card>
        ) : null}

        {enabled && !searchQuery.isFetching && hits.length === 0 && !searchUnavailable ? (
          <Card className="p-8 text-center">
            <CardContent className="p-0 space-y-2">
              <p className="font-display text-lg font-semibold text-foreground">Nenhum resultado encontrado</p>
              <p className="text-sm text-muted-foreground">
                Tente buscar por termos mais simples como &quot;amor&quot;, &quot;paz&quot; ou uma referência direta como &quot;Salmo 23&quot;.
              </p>
            </CardContent>
          </Card>
        ) : null}

        <div className="grid gap-4">
          {hits.map((hit) => (
            <Card
              key={`${hit.bibleVersionId}-${hit.bookSlug}-${hit.chapterNumber}-${hit.verseNumber}`}
              className="group border-amber-500/20 bg-card/80 transition hover:border-amber-500/40 hover:shadow-md"
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-display text-lg font-bold text-foreground">
                    {hit.bookTitle} {hit.chapterNumber}:{hit.verseNumber}
                  </CardTitle>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                    {hit.versionCode}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="font-serif text-lg leading-relaxed text-foreground">
                  {hit.formatted
                    ? splitMarked(hit.formatted).map((part, index) =>
                        part.marked ? (
                          <mark key={index} className="rounded-md bg-amber-500/25 px-1 py-0.5 font-semibold text-amber-900 dark:bg-amber-400/30 dark:text-amber-200">
                            {part.text}
                          </mark>
                        ) : (
                          part.text
                        ),
                      )
                    : highlightText(hit.text, debouncedQuery)}
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Link
                    href={`/read/${encodeURIComponent(hit.versionCode)}/${encodeURIComponent(hit.bookSlug)}/${hit.chapterNumber}#v${hit.verseNumber}`}
                    className={cn(
                      buttonVariants({ size: "sm", variant: "outline" }),
                      "gap-1.5 rounded-full border-amber-500/30 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10",
                    )}
                  >
                    <BookOpen className="size-3.5" /> Abrir no Capítulo
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Pagination */}
        {(hasMore || page > 1) && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/20 bg-card p-4 shadow-2xs">
            <div className="text-xs font-semibold text-muted-foreground">
              Página {page}{hasMore ? "+" : ""} de resultados
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-full text-xs font-semibold"
              >
                <ArrowLeft className="mr-1 size-3.5" /> Anterior
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!hasMore}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-full text-xs font-semibold"
              >
                Próximo <ArrowRight className="ml-1 size-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

