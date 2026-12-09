import Link from "next/link";
import { BookOpen, Heart, Search, Shield, User } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-20 w-full border-t border-border/60 bg-muted/30 pt-12 pb-8 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-12">
          <div className="space-y-4 sm:col-span-2 lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/30 dark:text-amber-400">
                <BookOpen className="size-5" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-foreground">
                Bíblia <span className="text-amber-600 dark:text-amber-400">Online</span>
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Plataforma moderna, elegante e graciosa para leitura, estudo e meditação da Palavra de Deus em múltiplos idiomas e versões.
            </p>
            <p className="font-serif text-xs italic text-amber-700/80 dark:text-amber-400/80">
              &ldquo;Lâmpada para os meus pés é tua palavra e luz, para o meu caminho.&rdquo; — Salmos 119:105
            </p>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-foreground">Navegação</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/livros" className="flex items-center gap-2 transition hover:text-amber-600 dark:hover:text-amber-400">
                  <BookOpen className="size-3.5" /> Leitura por Livros
                </Link>
              </li>
              <li>
                <Link href="/buscar" className="flex items-center gap-2 transition hover:text-amber-600 dark:hover:text-amber-400">
                  <Search className="size-3.5" /> Pesquisa Instantânea
                </Link>
              </li>
              <li>
                <Link href="/favoritos" className="flex items-center gap-2 transition hover:text-amber-600 dark:hover:text-amber-400">
                  <Heart className="size-3.5" /> Versículos Favoritos
                </Link>
              </li>
              <li>
                <Link href="/perfil" className="flex items-center gap-2 transition hover:text-amber-600 dark:hover:text-amber-400">
                  <User className="size-3.5" /> Sua Conta
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-foreground">Informações</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/licencas" className="flex items-center gap-2 transition hover:text-amber-600 dark:hover:text-amber-400">
                  <Shield className="size-3.5" /> Licenças e Direitos Autorais
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border/40 pt-6 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Bíblia Online — Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
