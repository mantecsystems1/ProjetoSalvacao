"use client";

import Link from "next/link";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BookOpen, KeyRound, User, Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import { useBibleStore } from "@/stores/bible-store";
import { syncLocalFavoritesToAccount } from "@/lib/user-library-api";
import { safeNextPath } from "@/lib/challenges-api";

type AuthResponse = {
  accessToken: string;
  expiresAtUtc: string;
  user: { id: string; email: string; displayName: string };
};

type ApiValidationError = {
  errors?: { propertyName?: string; errorMessage?: string }[];
  message?: string;
};

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function getApiErrorMessage(err: unknown, fallback: string) {
    if (err instanceof AxiosError) {
      const data = err.response?.data as ApiValidationError | undefined;
      const validationMessage = data?.errors?.map((item) => item.errorMessage).filter(Boolean).join(" ");
      return validationMessage || data?.message || fallback;
    }
    return fallback;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Informe email e senha.");
      return;
    }

    if (mode === "register" && !displayName.trim()) {
      setError("Informe seu nome para criar a conta.");
      return;
    }

    if (mode === "register" && password.length < 8) {
      setError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "login") {
        const res = await api.post<AuthResponse>("/auth/login", { email: email.trim(), password });
        const data = res.data;
        setSession(data.accessToken, data.expiresAtUtc, data.user);
      } else {
        const res = await api.post<AuthResponse>("/auth/register", {
          email: email.trim(),
          password,
          displayName: displayName.trim(),
        });
        const data = res.data;
        setSession(data.accessToken, data.expiresAtUtc, data.user);
      }

      // Favoritos marcados antes do login passam para a conta, para não se perderem.
      const { favorites, removeFavorite } = useBibleStore.getState();
      if (favorites.length > 0) {
        const synced = await syncLocalFavoritesToAccount(favorites);
        synced.forEach(removeFavorite);
      }

      // ?next=/desafio/X leva de volta para onde a pessoa estava (só caminhos internos).
      router.push(safeNextPath(new URLSearchParams(window.location.search).get("next")) ?? "/perfil");
      router.refresh();
    } catch (err) {
      setError(getApiErrorMessage(err, mode === "login" ? "Não foi possível entrar." : "Não foi possível registrar."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 px-4 py-12">
      {/* Brand Header */}
      <div className="text-center space-y-3">
        <Link href="/" className="inline-flex items-center gap-2 group">
          <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/30 dark:text-amber-400">
            <BookOpen className="size-5" />
          </div>
          <span className="font-display text-2xl font-bold tracking-tight text-foreground">
            Bíblia <span className="text-amber-600 dark:text-amber-400">Online</span>
          </span>
        </Link>
        <p className="text-xs uppercase tracking-widest text-amber-700 dark:text-amber-300 font-semibold">
          Sua Conta Pessoal
        </p>
      </div>

      <Card className="border-amber-500/25 bg-card/80 shadow-xl backdrop-blur-sm">
        <CardHeader className="space-y-3 text-center pb-2">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 rounded-xl bg-muted/60 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setMode("login"); setError(null); }}
              className={cn(
                "rounded-lg py-2 transition",
                mode === "login" ? "bg-background text-foreground shadow-2xs font-bold" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => { setMode("register"); setError(null); }}
              className={cn(
                "rounded-lg py-2 transition",
                mode === "register" ? "bg-background text-foreground shadow-2xs font-bold" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Criar Conta
            </button>
          </div>

          <CardTitle className="font-display text-2xl font-bold pt-2">
            {mode === "login" ? "Acessar sua Conta" : "Criar Nova Conta"}
          </CardTitle>
          <CardDescription className="text-xs">
            {mode === "login"
              ? "Entre para sincronizar seus favoritos e histórico de leitura."
              : "Crie uma conta para salvar seus trechos marcados em nuvem."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div className="space-y-1.5">
                <Label htmlFor="displayName" className="text-xs font-semibold text-muted-foreground">Seu Nome</Label>
                <div className="relative">
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Seu Nome Completo"
                    className="h-10 rounded-xl pl-9 text-sm"
                  />
                  <User className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold text-muted-foreground">E-mail</Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="h-10 rounded-xl pl-9 text-sm"
                />
                <Mail className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-semibold text-muted-foreground">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type="password"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-10 rounded-xl pl-9 text-sm"
                />
                <KeyRound className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-red-500/10 p-2.5 text-center text-xs font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-amber-600 font-semibold text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 h-10 text-sm shadow-md"
            >
              {loading ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar Minha Conta"}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" /> Voltar para o início
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
