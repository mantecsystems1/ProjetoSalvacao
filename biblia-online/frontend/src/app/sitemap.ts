import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import { fetchBooksByVersion, fetchVersions } from "@/lib/server-api";
import { bookPath, readerPath } from "@/lib/routes";
import { STORIES } from "@/data/stories";

// Regerado uma vez por dia. Só páginas públicas: login, perfil e favoritos ficam de fora.
export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl().replace(/\/$/, "");
  const url = (path: string) => `${base}${path}`;

  const routes: MetadataRoute.Sitemap = [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    { url: url("/livros"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/buscar"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/jogos"), changeFrequency: "monthly", priority: 0.7 },
    { url: url("/mapas"), changeFrequency: "monthly", priority: 0.7 },
    { url: url("/kids"), changeFrequency: "monthly", priority: 0.6 },
    { url: url("/kids/historias"), changeFrequency: "monthly", priority: 0.6 },
    ...STORIES.map((s) => ({ url: url(`/kids/historias/${s.id}`), changeFrequency: "yearly" as const, priority: 0.5 })),
    { url: url("/licencas"), changeFrequency: "monthly", priority: 0.3 },
  ];

  try {
    const versions = await fetchVersions();

    for (const version of versions) {
      routes.push({ url: url(`/livros/${encodeURIComponent(version.code)}`), changeFrequency: "monthly", priority: 0.8 });

      const books = await fetchBooksByVersion(version.id);
      for (const book of books) {
        routes.push({ url: url(bookPath(version.code, book.slug)), changeFrequency: "monthly", priority: 0.7 });
        for (let chapter = 1; chapter <= book.chapterCount; chapter++) {
          routes.push({ url: url(readerPath(version.code, book.slug, chapter)), changeFrequency: "yearly", priority: 0.6 });
        }
      }
    }
  } catch {
    // API indisponível: publica só as rotas fixas e tenta de novo na próxima regeneração.
  }

  return routes;
}
