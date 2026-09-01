"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
      <header className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-primary">Favoritos</p>
        <h1 className="text-4xl font-semibold tracking-tight">Versículos salvos</h1>
        <p className="max-w-2xl text-base leading-7 text-muted-foreground">
          {user
            ? "Favoritos sincronizados com sua conta. Eles acompanham você ao entrar em outro dispositivo."
            : "Favoritos locais deste dispositivo. Entre para salvar e sincronizar seus versículos na conta."}
        </p>
        {!user ? (
          <Link href="/login" className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
            Entrar para sincronizar
          </Link>
        ) : null}
      </header>

      {accountFavoritesQuery.isError ? (
        <Card>
          <CardContent>
            <p className="text-sm text-red-600">Não foi possível carregar os favoritos da conta agora.</p>
          </CardContent>
        </Card>
      ) : null}

      {accountFavoritesQuery.isLoading ? (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">Carregando favoritos...</p>
          </CardContent>
        </Card>
      ) : sortedFavorites.length === 0 ? (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {user ? "Você ainda não salvou favoritos na conta." : "Você ainda não salvou favoritos neste dispositivo."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {sortedFavorites.map((favorite) => (
            <Card key={favorite.id}>
              <CardHeader>
                <CardTitle className="text-base">
                  {favorite.bookTitle} {favorite.chapterNumber}:{favorite.verseNumber}
                </CardTitle>
                <CardDescription>{favorite.versionCode}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>Última vez salvo: {new Date(favorite.createdAtUtc).toLocaleString()}</p>
                  <p>Livro: {favorite.bookSlug}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/read/${encodeURIComponent(favorite.versionCode)}/${encodeURIComponent(favorite.bookSlug)}/${favorite.chapterNumber}`}
                    className={cn(buttonVariants({ size: "sm" }))}
                  >
                    Ler capítulo
                  </Link>
                  <button
                    type="button"
                    className={cn(buttonVariants({ size: "sm", variant: "outline" }))}
                    disabled={removeAccountFavorite.isPending}
                    onClick={() => {
                      if (user) {
                        removeAccountFavorite.mutate(favorite.id);
                      } else {
                        removeLocalFavorite(favorite.id);
                      }
                    }}
                  >
                    Remover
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
