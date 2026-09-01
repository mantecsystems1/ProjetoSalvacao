"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, BookOpen, Trash2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchAccountFavorites, removeAccountFavorite as deleteAccountFavorite } from "@/lib/user-library-api";
import { useAuthStore } from "@/stores/auth-store";
import { useBibleStore } from "@/stores/bible-store";
import { cn } from "@/lib/utils";

export default function FavoritesPage() {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const localFavorites = useBibleStore((state) => state.favorites);
  const removeLocalFavorite = useBibleStore((state) => state.removeFavorite);

  const accountFavoritesQuery = useQuery({
    queryKey: ["me", "favorites"],
    queryFn: fetchAccountFavorites,
    enabled: !!user,
  });

  const removeAccountFavorite = useMutation({
    mutationFn: async (favoriteId: string) => {
      await deleteAccountFavorite(favoriteId);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me", "favorites"] }),
  });

  const favorites = useMemo(
    () => (user ? (accountFavoritesQuery.data ?? []) : localFavorites),
    [accountFavoritesQuery.data, localFavorites, user],
  );

  const sortedFavorites = useMemo(
    () => [...favorites].sort((a, b) => b.createdAtUtc.localeCompare(a.createdAtUtc)),
    [favorites],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-rose-700 dark:text-rose-300">
          <Heart className="size-3.5 fill-current" /> Seus Versículos Salvos
        </div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Versículos Favoritos
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          {user
            ? "Seus versículos favoritos sincronizados em nuvem com sua conta."
            : "Favoritos salvos neste dispositivo. Faça login para sincronizar em todos os seus aparelhos."}
        </p>
        {!user && (
          <Link
            href="/login"
            className={cn(
              buttonVariants({ size: "sm", variant: "outline" }),
              "gap-1.5 rounded-full border-amber-500/30 font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10",
            )}
          >
            Entrar para Sincronizar
          </Link>
        )}
      </header>

      {accountFavoritesQuery.isError ? (
        <Card className="border-red-500/30 bg-red-500/5 p-4 text-red-600">
          <CardContent className="p-0 text-sm">
            Não foi possível carregar os favoritos da conta no momento.
          </CardContent>
        </Card>
      ) : null}

      {accountFavoritesQuery.isLoading ? (
        <Card className="p-8 text-center">
          <CardContent className="p-0 text-sm text-muted-foreground">
            Carregando seus favoritos...
          </CardContent>
        </Card>
      ) : sortedFavorites.length === 0 ? (
        <Card className="p-12 text-center border-amber-500/20 bg-card/80">
          <CardContent className="p-0 space-y-4 max-w-md mx-auto">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Heart className="size-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-foreground">Nenhum favorito guardado ainda</h3>
            <p className="text-sm text-muted-foreground">
              Enquanto lê um capítulo ou pesquisa versículos, clique no coração ao lado do texto para guardá-lo aqui.
            </p>
            <Link
              href="/livros"
              className={cn(
                buttonVariants({ size: "sm" }),
                "rounded-full bg-amber-600 font-semibold text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 px-6",
              )}
            >
              Explorar Bíblia
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {sortedFavorites.map((favorite) => (
            <Card
              key={favorite.id}
              className="group border-amber-500/20 bg-card/80 transition hover:border-amber-500/40 hover:shadow-md"
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-display text-lg font-bold text-foreground">
                    {favorite.bookTitle} {favorite.chapterNumber}:{favorite.verseNumber}
                  </CardTitle>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                    {favorite.versionCode}
                  </span>
                </div>
                <CardDescription className="text-xs text-muted-foreground">
                  Salvo em {new Date(favorite.createdAtUtc).toLocaleDateString("pt-BR")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/50">
                  <Link
                    href={`/read/${encodeURIComponent(favorite.versionCode)}/${encodeURIComponent(favorite.bookSlug)}/${favorite.chapterNumber}#v${favorite.verseNumber}`}
                    className={cn(
                      buttonVariants({ size: "sm", variant: "outline" }),
                      "gap-1.5 rounded-full border-amber-500/30 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10",
                    )}
                  >
                    <BookOpen className="size-3.5" /> Ler Capítulo
                  </Link>

                  <button
                    type="button"
                    disabled={removeAccountFavorite.isPending}
                    onClick={() => {
                      if (user) {
                        removeAccountFavorite.mutate(favorite.id);
                      } else {
                        removeLocalFavorite(favorite.id);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-full p-2 text-xs font-semibold text-muted-foreground hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 transition"
                    title="Remover dos favoritos"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
