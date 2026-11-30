import Link from "next/link";
import type { Metadata } from "next";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-semibold">Página não encontrada</h1>
      <p className="text-muted-foreground">O livro, capítulo ou página que você procurou não existe nesta versão.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/livros" className={buttonVariants()}>
          Escolher um livro
        </Link>
        <Link href="/buscar" className={buttonVariants({ variant: "outline" })}>
          Buscar um versículo
        </Link>
      </div>
    </div>
  );
}
