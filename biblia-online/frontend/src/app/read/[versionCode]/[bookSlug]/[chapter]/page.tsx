import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { SeoBreadcrumbs } from "@/components/seo-breadcrumbs";
import { SeoJsonLd } from "@/components/seo-jsonld";
import { cn } from "@/lib/utils";
import type { Chapter, ChapterRef } from "@/lib/types";
import { fetchChapter, fetchVersionByCode } from "@/lib/server-api";
import { buildArticleSchema, buildChapterDescription, getCanonicalUrl } from "@/lib/seo";
import { readerPath } from "@/lib/routes";
import { ReaderVerseList } from "./reader-verse-list";

// O texto bíblico quase nunca muda: a página é regerada no máximo de hora em hora.
export const revalidate = 3600;

type Props = {
  params: Promise<{ versionCode: string; bookSlug: string; chapter: string }>;
};

async function loadChapter(params: Props["params"]): Promise<Chapter | null> {
  const { versionCode, bookSlug, chapter } = await params;
  const n = Number(chapter);
  if (!Number.isInteger(n) || n < 1) return null;

  const version = await fetchVersionByCode(versionCode);
  if (!version) return null;

  return fetchChapter(version.id, bookSlug, n);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ch = await loadChapter(params);
  if (!ch) return { title: "Capítulo não encontrado", robots: { index: false } };

  const title = `${ch.bookTitle} ${ch.chapterNumber} (${ch.versionCode})`;
  const description = buildChapterDescription(ch.bookTitle, ch.chapterNumber, ch.versionName, ch.verses.map((v) => v.text)).slice(0, 160);
  const url = getCanonicalUrl(readerPath(ch.versionCode, ch.bookSlug, ch.chapterNumber));

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article", locale: ch.languageCode },
    twitter: { card: "summary_large_image", title, description },
  };
}

function ChapterLink({ versionCode, target, label }: { versionCode: string; target: ChapterRef; label: string }) {
  return (
    <Link
      href={readerPath(versionCode, target.bookSlug, target.chapterNumber)}
      rel={label === "Anterior" ? "prev" : "next"}
      className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}
    >
      {label}: {target.bookTitle} {target.chapterNumber}
    </Link>
  );
}

export default async function ReaderPage({ params }: Props) {
  const ch = await loadChapter(params);
  if (!ch) notFound();

  const path = readerPath(ch.versionCode, ch.bookSlug, ch.chapterNumber);
  const breadcrumb = [
    { label: "Início", href: "/" },
    { label: ch.versionName, href: `/livros/${encodeURIComponent(ch.versionCode)}` },
    { label: ch.bookTitle, href: `/livros/${encodeURIComponent(ch.versionCode)}/${encodeURIComponent(ch.bookSlug)}` },
    { label: `Capítulo ${ch.chapterNumber}`, href: path },
  ];
  const jsonLd = {
    ...buildArticleSchema({
      url: getCanonicalUrl(path),
      title: `${ch.bookTitle} ${ch.chapterNumber} · ${ch.versionName}`,
      description: buildChapterDescription(ch.bookTitle, ch.chapterNumber, ch.versionName, ch.verses.map((v) => v.text)),
      breadcrumb,
      section: ch.bookTitle,
    }),
    inLanguage: ch.languageCode,
  };

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <SeoJsonLd data={jsonLd} />
      <SeoBreadcrumbs items={breadcrumb} />

      <header className="mb-8 mt-4 space-y-2">
        <p className="text-sm text-muted-foreground">{ch.versionName}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{ch.bookTitle}</h1>
        <p className="text-muted-foreground">
          Capítulo {ch.chapterNumber} de {ch.chapterCount}
        </p>
      </header>

      <ReaderVerseList chapter={ch} />

      <nav aria-label="Navegação entre capítulos" className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {ch.previous ? <ChapterLink versionCode={ch.versionCode} target={ch.previous} label="Anterior" /> : <span />}
        {ch.next ? <ChapterLink versionCode={ch.versionCode} target={ch.next} label="Próximo" /> : <span />}
      </nav>
    </article>
  );
}
