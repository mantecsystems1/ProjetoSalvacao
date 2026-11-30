import Link from "next/link";
import type { Metadata } from "next";
import { BookImage, Palette, Puzzle, PencilLine, UserRound } from "lucide-react";

export const metadata: Metadata = {
  title: "Bíblia Kids",
  description: "Bíblia para crianças: histórias ilustradas, desenhos para colorir e brincadeiras com versículos.",
};

const activities = [
  { href: "/kids/historias", title: "Histórias", description: "Histórias da Bíblia com figuras. Dá para ouvir!", icon: BookImage, color: "bg-rose-100 border-rose-300 text-rose-950 dark:bg-rose-900/40 dark:border-rose-700 dark:text-rose-50" },
  { href: "/kids/quem-sou-eu", title: "Quem sou eu?", description: "Adivinhe o personagem pelas dicas.", icon: UserRound, color: "bg-sky-100 border-sky-300 text-sky-950 dark:bg-sky-900/40 dark:border-sky-700 dark:text-sky-50" },
  { href: "/kids/montar", title: "Monte o versículo", description: "Coloque as palavras na ordem.", icon: Puzzle, color: "bg-emerald-100 border-emerald-300 text-emerald-950 dark:bg-emerald-900/40 dark:border-emerald-700 dark:text-emerald-50" },
  { href: "/kids/completar", title: "Complete o versículo", description: "Qual palavra está faltando?", icon: PencilLine, color: "bg-amber-100 border-amber-300 text-amber-950 dark:bg-amber-900/40 dark:border-amber-700 dark:text-amber-50" },
  { href: "/kids/colorir", title: "Colorir", description: "Pinte a arca de Noé, Jonas e outros desenhos.", icon: Palette, color: "bg-violet-100 border-violet-300 text-violet-950 dark:bg-violet-900/40 dark:border-violet-700 dark:text-violet-50" },
];

export default function KidsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <header className="space-y-2 text-center">
        <h1 className="font-display text-5xl font-extrabold tracking-tight">Bíblia Kids</h1>
        <p className="text-xl text-muted-foreground">Escolha uma história ou brincadeira e ganhe estrelas!</p>
      </header>

      <ul className="grid gap-4">
        {activities.map(({ href, title, description, icon: Icon, color }) => (
          <li key={href}>
            <Link href={href} className={`flex items-center gap-5 rounded-3xl border-4 p-6 shadow-sm transition active:scale-[0.98] ${color}`}>
              <Icon className="size-14 shrink-0" aria-hidden />
              <span>
                <span className="block font-display text-3xl font-extrabold">{title}</span>
                <span className="block text-lg opacity-80">{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="text-center text-sm text-muted-foreground">
        Para pais e professores: os versículos vêm da versão escolhida no site, e as estrelas ficam guardadas neste aparelho.
      </p>
    </div>
  );
}
