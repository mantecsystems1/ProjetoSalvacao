import { notFound, permanentRedirect } from "next/navigation";
import { fetchDefaultVersion, fetchVersionByCode } from "@/lib/server-api";
import { bookPath } from "@/lib/routes";

type Props = {
  params: Promise<{ book: string }>;
  searchParams?: Promise<{ version?: string }>;
};

/** Rota antiga (/genesis?version=X). Redireciona (308) para a página do livro com a versão na URL. */
export default async function LegacyBookRedirect({ params, searchParams }: Props) {
  const { book } = await params;
  const versionCode = (await searchParams)?.version;

  const version = (versionCode ? await fetchVersionByCode(versionCode) : null) ?? (await fetchDefaultVersion());
  if (!version) notFound();

  permanentRedirect(bookPath(version.code, book));
}
