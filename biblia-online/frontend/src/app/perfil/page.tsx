"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { User, Settings, History, Bookmark, Search, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { api } from "@/lib/api-client";
import { useBibleStore } from "@/stores/bible-store";
import { useAuthStore } from "@/stores/auth-store";
import type { BibleVersion } from "@/lib/types";
import { cn } from "@/lib/utils";

async function fetchVersions(): Promise<BibleVersion[]> {
  const response = await api.get<BibleVersion[]>("/versions");
  return response.data;
}

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const theme = useBibleStore((state) => state.theme);
  const selectedVersionCode = useBibleStore((state) => state.selectedVersionCode);
  const setSelectedVersionCode = useBibleStore((state) => state.setSelectedVersionCode);
  const history = useBibleStore((state) => state.history);
  const favorites = useBibleStore((state) => state.favorites);
  const clearHistory = useBibleStore((state) => state.clearHistory);

  const versionsQuery = useQuery({ queryKey: ["versions"], queryFn: fetchVersions });

  const selectedVersion = useMemo(
    () => versionsQuery.data?.find((version) => version.code === selectedVersionCode),
    [selectedVersionCode, versionsQuery.data],
  );

  const historyItems = useMemo(
    () => [...history].sort((a, b) => b.lastReadAtUtc.localeCompare(a.lastReadAtUtc)).slice(0, 10),
    [history],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-300">
          <User className="size-3.5" /> Painel de Leitura
        </div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          {user ? `Olá, ${user.displayName}` : "Sua Biblioteca Pessoal"}
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Gerencie suas preferências de leitura, versão padrão e acompanhe seu histórico neste dispositivo.
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Preferências */}
        <Card className="border-amber-500/25 bg-card/80 shadow-md backdrop-blur-sm">
          <CardHeader className="space-y-1">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <Settings className="size-5" />
              <CardTitle className="font-display text-2xl font-bold">Preferências</CardTitle>
            </div>
            <CardDescription className="text-xs">Escolha sua versão e configurações locais.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border/80 bg-background/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tema Visual</p>
                <p className="mt-1 font-display text-lg font-bold text-foreground">
                  {theme === "dark" ? "Obsidian (Escuro)" : "Pergaminho (Claro)"}
                </p>
              </div>

              <div className="rounded-xl border border-border/80 bg-background/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Favoritos Guardados</p>
                <p className="mt-1 font-display text-lg font-bold text-amber-700 dark:text-amber-300">
                  {favorites.length} versículo(s)
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="pref-version" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Versão Padrão de Leitura
              </label>
              <select
                id="pref-version"
                className="h-11 w-full rounded-xl border border-amber-500/30 bg-background px-3 text-sm font-medium text-foreground focus:ring-1 focus:ring-amber-500"
                value={selectedVersionCode}
                onChange={(event) => setSelectedVersionCode(event.target.value)}
              >
                {versionsQuery.data?.map((version) => (
                  <option key={version.id} value={version.code}>
                    {version.name} ({version.code})
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Histórico */}
        <Card className="border-amber-500/25 bg-card/80 shadow-md backdrop-blur-sm">
          <CardHeader className="space-y-1">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <History className="size-5" />
              <CardTitle className="font-display text-2xl font-bold">Histórico Recente</CardTitle>
            </div>
            <CardDescription className="text-xs">Últimos capítulos lidos.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {historyItems.length === 0 ? (
              <p className="text-xs text-muted-foreground italic">
                Seu histórico aparecerá aqui conforme você lê os capítulos.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {historyItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 p-3 text-sm">
                    <div>
                      <p className="font-display font-bold text-foreground">
                        {item.bookTitle} {item.chapterNumber}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(item.lastReadAtUtc).toLocaleDateString("pt-BR")} • {item.versionCode}
                      </p>
                    </div>
                    <Link
                      href={`/read/${encodeURIComponent(item.versionCode)}/${encodeURIComponent(item.bookSlug)}/${item.chapterNumber}`}
                      className={cn(buttonVariants({ size: "sm", variant: "ghost" }), "size-8 rounded-full p-0 text-amber-600 dark:text-amber-400")}
                      title="Continuar leitura"
                    >
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {historyItems.length > 0 && (
              <button
                type="button"
                className="text-xs text-muted-foreground hover:text-destructive transition font-medium"
                onClick={clearHistory}
              >
                Limpar histórico
              </button>
            )}
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Atalhos Rápidos */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/livros"
          className={cn(
            buttonVariants({ size: "lg" }),
            "gap-2 rounded-2xl bg-amber-600 font-semibold text-white shadow-md hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600",
          )}
        >
          <Bookmark className="size-5" /> Abrir Bíblia
        </Link>
        <Link
          href="/buscar"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "gap-2 rounded-2xl border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 font-semibold",
          )}
        >
          <Search className="size-5" /> Pesquisar Versículos
        </Link>
        <Link
          href={user ? "/conta" : "/login"}
          className={cn(
            buttonVariants({ variant: "secondary", size: "lg" }),
            "gap-2 rounded-2xl font-semibold",
          )}
        >
          <User className="size-5" /> {user ? "Minha Conta" : "Fazer Login"}
        </Link>
      </section>
    </div>
  );
}
