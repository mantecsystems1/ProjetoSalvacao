import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoBreadcrumbs } from "@/components/seo-breadcrumbs";
import { fetchBookBySlug, fetchVersionByCode } from "@/lib/server-api";
import { bookPath, readerPath } from "@/lib/routes";
import { getCanonicalUrl } from "@/lib/seo";

export const revalidate = 3600;

type Props = { params: Promise<{ versionCode: string; bookSlug: string }> };

async function load(params: Props["params"]) {
  const { versionCode, bookSlug } = await params;
  const version = await fetchVersionByCode(versionCode);
  if (!version) return null;
  const book = await fetchBookBySlug(version.id, bookSlug);
  return book ? { version, book } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  if (!data) return { title: "Livro não encontrado", robots: { index: false } };

  const { version, book } = data;
  return {
    title: `${book.title} · ${version.name}`,
    description: `Leia os ${book.chapterCount} capítulos de ${book.title} na versão ${version.name}.`,
    alternates: { canonical: getCanonicalUrl(bookPath(version.code, book.slug)) },
  };
}

export default async function BookChaptersPage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();

  const { version, book } = data;
  const chapters = Array.from({ length: book.chapterCount }, (_, i) => i + 1);

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <SeoBreadcrumbs
        items={[
          { label: "Início", href: "/" },
          { label: version.name, href: `/livros/${encodeURIComponent(version.code)}` },
          { label: book.title, href: bookPath(version.code, book.slug) },
        ]}
      />

      <header className="space-y-2">
        <p className="text-sm text-muted-foreground">{version.name}</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight">{book.title}</h1>
        <p className="text-muted-foreground">{book.chapterCount} capítulos</p>
      </header>

      <nav aria-label={`Capítulos de ${book.title}`}>
        <ol className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
          {chapters.map((n) => (
            <li key={n}>
              <Link
                href={readerPath(version.code, book.slug, n)}
                className="flex aspect-square items-center justify-center rounded-lg border border-border/80 bg-card text-sm font-semibold shadow-2xs transition hover:border-amber-500/40 hover:text-amber-700 dark:hover:text-amber-400"
              >
                {n}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
