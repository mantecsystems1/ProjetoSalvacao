import Link from "next/link";
import type { Metadata } from "next";
import { Brain, Puzzle, Trophy, HelpCircle, Users, UserSearch, Map as MapIcon, Baby } from "lucide-react";

export const metadata: Metadata = {
  title: "Jogos bíblicos",
  description: "Quiz bíblico, montar o versículo, memorização com revisão espaçada e conquistas.",
};

const games = [
  { href: "/jogos/quiz", title: "Quiz bíblico", description: "10 perguntas sobre livros e palavras dos versículos.", icon: HelpCircle },
  { href: "/jogos/montar", title: "Montar o versículo", description: "Coloque as palavras do versículo na ordem certa.", icon: Puzzle },
  { href: "/jogos/desafio", title: "Desafio entre amigos", description: "Crie um quiz, mande o link e veja o ranking do grupo.", icon: Users },
  { href: "/jogos/personagem", title: "Personagem misterioso", description: "Descubra quem é pelas dicas: quanto menos dicas, mais pontos.", icon: UserSearch },
  { href: "/jogos/memorizar", title: "Memorizar", description: "Guarde versículos com revisões em 1, 3, 7 e 14 dias.", icon: Brain },
  { href: "/mapas", title: "Mapas e linha do tempo", description: "As viagens de Paulo, o êxodo e a vida de Jesus no mapa.", icon: MapIcon },
  { href: "/kids", title: "Bíblia Kids", description: "Histórias ilustradas, desenhos para colorir e brincadeiras para as crianças.", icon: Baby },
  { href: "/conquistas", title: "Conquistas", description: "Medalhas por leitura, jogos e dias seguidos.", icon: Trophy },
];

const comingSoon: string[] = [];

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="font-display text-4xl font-extrabold tracking-tight">Jogos bíblicos</h1>
        <p className="text-muted-foreground">
          Aprenda brincando. As perguntas saem do próprio texto da Bíblia. Entre na sua conta para guardar a pontuação e ganhar conquistas.
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2">
        {games.map(({ href, title, description, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="group flex h-full items-start gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-amber-500/40 hover:shadow-sm"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300">
                <Icon className="size-5" />
              </span>
              <span className="space-y-1">
                <span className="block font-display text-lg font-bold group-hover:text-amber-700 dark:group-hover:text-amber-400">{title}</span>
                <span className="block text-sm text-muted-foreground">{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {comingSoon.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Em breve</h2>
          <p className="text-sm text-muted-foreground">{comingSoon.join(" · ")}</p>
        </section>
      ) : null}
    </div>
  );
}
