"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Download, Gamepad2, Heart, Search, User, Shield, Wifi, WifiOff, Menu, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { api } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import { useBibleStore } from "@/stores/bible-store";
import type { BibleVersion } from "@/lib/types";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const selectedVersionCode = useBibleStore((s) => s.selectedVersionCode);
  const setSelectedVersionCode = useBibleStore((s) => s.setSelectedVersionCode);
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function fetchVersions(): Promise<BibleVersion[]> {
    const response = await api.get<BibleVersion[]>('/versions');
    return response.data;
  }

  const versionsQuery = useQuery({
    queryKey: ['header-versions'],
    queryFn: fetchVersions,
  });

  const versions = versionsQuery.data ?? [];
  const activeVersionCode = versions.some((version) => version.code === selectedVersionCode)
    ? selectedVersionCode
    : (versions[0]?.code ?? "");

  useEffect(() => {
    if (versions.length > 0 && activeVersionCode !== selectedVersionCode) {
      setSelectedVersionCode(activeVersionCode);
    }
  }, [activeVersionCode, selectedVersionCode, setSelectedVersionCode, versions.length]);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      const installEvent = event as BeforeInstallPromptEvent;
      event.preventDefault();
      setInstallPromptEvent(installEvent);
    };

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const installApp = async () => {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    await installPromptEvent.userChoice;
    setInstallPromptEvent(null);
  };

  const navItems = [
    { href: "/livros", label: "Livros", icon: BookOpen },
    { href: "/buscar", label: "Buscar", icon: Search },
    { href: "/jogos", label: "Jogos", icon: Gamepad2 },
    { href: "/favoritos", label: "Favoritos", icon: Heart },
    { href: "/perfil", label: "Perfil", icon: User },
    { href: "/licencas", label: "Licenças", icon: Shield },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group">
            <div className="flex size-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/30 transition group-hover:bg-amber-500/25 dark:text-amber-400">
              <BookOpen className="size-5 transition group-hover:scale-105" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl whitespace-nowrap">
              Bíblia <span className="text-amber-600 dark:text-amber-400">Online</span>
            </span>
          </Link>

          <div className="hidden sm:block shrink-0 max-w-[180px] md:max-w-[240px] xl:max-w-[300px]">
            <label htmlFor="selected-version" className="sr-only">
              Selecionar versão
            </label>
            <div className="relative">
              <select
                id="selected-version"
                value={activeVersionCode}
                disabled={versionsQuery.isLoading || versions.length === 0}
                onChange={(event) => {
                  const versionCode = event.target.value;
                  setSelectedVersionCode(versionCode);
                  router.push(`/livros/${encodeURIComponent(versionCode)}`);
                }}
                className={cn(
                  "h-8 w-full truncate rounded-full border border-amber-500/30 bg-amber-500/5 pl-3 pr-7 text-xs font-semibold text-foreground shadow-xs transition hover:bg-amber-500/10 focus:outline-hidden focus:ring-1 focus:ring-amber-500 dark:bg-amber-400/10 dark:hover:bg-amber-400/20",
                )}
              >
                {versionsQuery.isLoading ? (
                  <option>Carregando...</option>
                ) : versions.length ? (
                  versions.map((version) => (
                    <option key={version.id} value={version.code} className="bg-background text-foreground">
                      {version.name} ({version.code})
                    </option>
                  ))
                ) : (
                  <option>Sem versão</option>
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Desktop Navigation (visível a partir de xl para evitar aperto em laptops de 13/14 polegadas) */}
        <nav className="hidden items-center gap-1 xl:flex shrink-0">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  buttonVariants({ variant: isActive ? "secondary" : "ghost", size: "sm" }),
                  "gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap transition",
                  isActive
                    ? "bg-amber-500/15 font-semibold text-amber-700 dark:bg-amber-400/15 dark:text-amber-300"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
                {item.label}
              </Link>
            );
          })}

          <div className="ml-1 flex items-center gap-2 border-l border-border/60 pl-2.5">
            <span
              title={isOnline ? "Conectado" : "Sem conexão"}
              className="inline-flex items-center gap-1 rounded-full bg-muted/60 px-2 py-1 text-[11px] font-medium text-muted-foreground whitespace-nowrap"
            >
              {isOnline ? (
                <>
                  <Wifi className="size-3 text-emerald-500" />
                  <span>Online</span>
                </>
              ) : (
                <>
                  <WifiOff className="size-3 text-amber-500" />
                  <span>Offline</span>
                </>
              )}
            </span>

            {installPromptEvent ? (
              <button
                onClick={installApp}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "h-8 gap-1.5 rounded-full border-amber-500/30 px-3 text-xs font-medium text-amber-600 hover:bg-amber-500/10 dark:text-amber-400 whitespace-nowrap",
                )}
              >
                <Download className="size-3" />
                Instalar
              </button>
            ) : null}

            <ThemeToggle />

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 rounded-full border-amber-500/30 px-3 text-xs font-semibold max-w-[160px] truncate")}>
                  <User className="mr-1.5 size-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span className="truncate">{user.displayName}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => router.push("/perfil")}>Minha Conta</DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => {
                      clearSession();
                      router.refresh();
                    }}
                  >
                    Sair da conta
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/login" className={cn(buttonVariants({ variant: "default", size: "sm" }), "h-8 rounded-full bg-amber-600 text-xs font-semibold text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 whitespace-nowrap")}>
                Entrar
              </Link>
            )}
          </div>
        </nav>

        {/* Mobile & Tablet Toggle (abaixo de xl) */}
        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex size-9 items-center justify-center rounded-lg border border-border bg-background text-foreground"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-b border-border bg-background/95 p-4 backdrop-blur-xl xl:hidden">
          <div className="mb-3 pb-3 border-b border-border">
            <label htmlFor="selected-version-mobile" className="mb-1 block text-xs font-medium text-muted-foreground">
              Versão ativa da Bíblia:
            </label>
            <select
              id="selected-version-mobile"
              value={activeVersionCode}
              disabled={versionsQuery.isLoading || versions.length === 0}
              onChange={(event) => {
                const versionCode = event.target.value;
                setSelectedVersionCode(versionCode);
                router.push(`/livros/${encodeURIComponent(versionCode)}`);
                setMobileMenuOpen(false);
              }}
              className="w-full rounded-lg border border-amber-500/30 bg-background p-2 text-sm font-medium text-foreground"
            >
              {versions.map((version) => (
                <option key={version.id} value={version.code}>
                  {version.name} ({version.code})
                </option>
              ))}
            </select>
          </div>

          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                    isActive
                      ? "bg-amber-500/15 font-semibold text-amber-700 dark:bg-amber-400/15 dark:text-amber-300"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}

            {user ? (
              <div className="mt-2 border-t border-border pt-3">
                <p className="px-3 pb-2 text-xs font-semibold uppercase text-muted-foreground">Logado como {user.displayName}</p>
                <button
                  onClick={() => {
                    clearSession();
                    setMobileMenuOpen(false);
                    router.refresh();
                  }}
                  className="w-full text-left rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
                >
                  Sair
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 flex w-full items-center justify-center rounded-lg bg-amber-600 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
              >
                Entrar
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
