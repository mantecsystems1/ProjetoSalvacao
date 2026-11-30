import { notFound, permanentRedirect } from "next/navigation";
import { fetchDefaultVersion, fetchVersionByCode } from "@/lib/server-api";
import { readerPath } from "@/lib/routes";

type Props = {
  params: Promise<{ book: string; chapter: string }>;
  searchParams?: Promise<{ version?: string }>;
};

/** Rota antiga (/genesis/1?version=X). Redireciona (308) para a rota oficial /read/{versão}/{livro}/{capítulo}. */
export default async function LegacyChapterRedirect({ params, searchParams }: Props) {
  const { book, chapter } = await params;
  const n = Number(chapter);
  if (!Number.isInteger(n) || n < 1) notFound();

  const versionCode = (await searchParams)?.version;
  const version = (versionCode ? await fetchVersionByCode(versionCode) : null) ?? (await fetchDefaultVersion());
  if (!version) notFound();

  permanentRedirect(readerPath(version.code, book, n));
}
