import Link from "next/link";
import { BookOpen, Search, Volume2, Bookmark, Sparkles, ArrowRight, Quote } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function HomePage() {
  const verseOfTheDay = {
    text: "O Senhor é o meu pastor; nada me faltará. Deita-me em verdes pastos, guia-me mansamente a águas tranquilas.",
    reference: "Salmos 23:1-2",
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-gradient-to-b from-amber-500/10 via-background to-background p-8 sm:p-12 lg:p-16 shadow-xl">
        <div className="absolute -top-24 -right-24 size-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 size-96 rounded-full bg-amber-600/5 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-300">
            <Sparkles className="size-3.5" />
            Bíblia Sagrada Digital
          </div>

          <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.1]">
            A Palavra de Deus com <span className="text-amber-600 dark:text-amber-400">Elegância e Fluidez</span>
          </h1>

          <p className="text-base text-muted-foreground sm:text-lg lg:text-xl leading-relaxed max-w-2xl">
            Uma experiência nobre de leitura bíblica responsiva. Navegue por múltiplos idiomas e versões, pesquise versículos instantaneamente e ouça em voz alta.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/livros"
              className={cn(
                buttonVariants({ size: "lg" }),
                "gap-2 rounded-full bg-amber-600 font-semibold text-white shadow-md hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 px-6",
              )}
            >
              <BookOpen className="size-5" />
              Começar Leitura
            </Link>

            <Link
              href="/buscar"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "gap-2 rounded-full border-amber-500/30 hover:bg-amber-500/10 px-6",
              )}
            >
              <Search className="size-5 text-amber-600 dark:text-amber-400" />
              Buscar Versículos
            </Link>
          </div>
        </div>
      </section>

      {/* Versículo do Dia */}
      <section className="rounded-3xl border border-amber-500/25 bg-card/70 p-8 shadow-sm backdrop-blur-sm">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Quote className="size-4" /> Versículo em Destaque
            </div>
            <blockquote className="font-serif text-xl sm:text-2xl italic leading-relaxed text-foreground">
              &ldquo;{verseOfTheDay.text}&rdquo;
            </blockquote>
            <p className="font-sans text-sm font-semibold text-amber-700 dark:text-amber-300">
              {verseOfTheDay.reference}
            </p>
          </div>
          <div>
            <Link
              href="/livros"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5 rounded-full border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10",
              )}
            >
              Ler Bíblia Completa <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Recursos e Funcionalidades */}
      <section className="space-y-8">
        <div className="text-center space-y-3">
          <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
            Projetado para seu momento de estudo e devoção
          </h2>
          <p className="text-muted-foreground text-base max-w-xl mx-auto">
            Recursos pensados para tornar a leitura bíblica fluida, agradável e acessível em qualquer dispositivo.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="group rounded-2xl border border-border/80 bg-card p-6 shadow-xs transition hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-md">
            <div className="flex size-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <BookOpen className="size-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-foreground">Navegação Tradicional</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Abra qualquer livro e capítulo com extrema facilidade, divididos por Antigo e Novo Testamento.
            </p>
          </div>

          <div className="group rounded-2xl border border-border/80 bg-card p-6 shadow-xs transition hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-md">
            <div className="flex size-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Search className="size-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-foreground">Pesquisa Instantânea</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Encontre versículos por palavras-chave, frases ou referências diretas como João 3:16 com realce visual.
            </p>
          </div>

          <div className="group rounded-2xl border border-border/80 bg-card p-6 shadow-xs transition hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-md">
            <div className="flex size-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Volume2 className="size-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-foreground">Leitura em Áudio</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Ouça capítulos inteiros em voz alta com síntese de voz integrada no seu idioma de preferência.
            </p>
          </div>

          <div className="group rounded-2xl border border-border/80 bg-card p-6 shadow-xs transition hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-md">
            <div className="flex size-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Bookmark className="size-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-foreground">Favoritos & Histórico</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Guarde os versículos que mais tocam seu coração e acompanhe seu histórico de leitura diária.
            </p>
          </div>

          <div className="group rounded-2xl border border-border/80 bg-card p-6 shadow-xs transition hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-md">
            <div className="flex size-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Sparkles className="size-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-foreground">Modo Claro & Escuro</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Tema Pergaminho Suave para o dia e Obsidian Noturno para leituras no escuro sem cansar a vista.
            </p>
          </div>

          <div className="group rounded-2xl border border-border/80 bg-card p-6 shadow-xs transition hover:-translate-y-1 hover:border-amber-500/40 hover:shadow-md">
            <div className="flex size-12 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <BookOpen className="size-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-foreground">Múltiplas Versões</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Compare e leia em traduções consagradas como NVI, ARC, NVT, KJV e WEB.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action Final */}
      <section className="rounded-3xl bg-gradient-to-r from-amber-600 to-amber-700 p-8 sm:p-12 text-white shadow-xl dark:from-amber-600 dark:to-amber-800">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <h2 className="font-display text-3xl font-bold tracking-tight">Comece sua leitura bíblica agora</h2>
            <p className="text-amber-100 text-base max-w-xl">
              Escolha sua versão favorita no topo da página e mergulhe no texto bíblico com conforto.
            </p>
          </div>
          <div>
            <Link
              href="/livros"
              className={cn(
                buttonVariants({ size: "lg" }),
                "rounded-full bg-white font-bold text-amber-900 shadow-lg hover:bg-amber-50 px-8",
              )}
            >
              Abrir Bíblia
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

