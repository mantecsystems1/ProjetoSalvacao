import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { STORIES } from "@/data/stories";

export const metadata: Metadata = {
  title: "Histórias ilustradas",
  description: "Histórias da Bíblia contadas para crianças, com ilustrações e leitura em voz alta.",
};

export default function StoriesPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
      <Link href="/kids" className="inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-base font-semibold">
        <ArrowLeft className="size-5" /> Voltar
      </Link>
      <header className="space-y-2 text-center">
        <h1 className="font-display text-5xl font-extrabold tracking-tight">Histórias ilustradas</h1>
        <p className="text-xl text-muted-foreground">Escolha uma história. Dá para ouvir também!</p>
      </header>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {STORIES.map((story) => (
          <li key={story.id}>
            <Link
              href={`/kids/historias/${story.id}`}
              className="block overflow-hidden rounded-3xl border-4 border-border bg-card shadow-sm transition active:scale-[0.98] hover:border-amber-400"
            >
              <Image src={story.image} alt="" width={500} height={570} className="aspect-[5/5.7] w-full object-cover" />
              <span className="block p-3 text-center font-display text-lg font-bold leading-tight">{story.title}</span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="text-center text-sm text-muted-foreground">
        Ilustrações: cartões bíblicos da Providence Lithograph Company (1898–1907), em domínio público. Créditos em{" "}
        <Link href="/licencas" className="underline">
          Licenças
        </Link>
        .
      </p>
    </div>
  );
}
