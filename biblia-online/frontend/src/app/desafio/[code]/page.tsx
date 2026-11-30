import type { Metadata } from "next";
import { getServerApiUrl } from "@/lib/env";
import type { ChallengePlay } from "@/lib/challenges-api";
import { ChallengePlayer } from "./challenge-player";

type Props = { params: Promise<{ code: string }> };

/** Título e descrição do link (aparecem na prévia do WhatsApp). Sem cache: o número de participantes muda. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  try {
    const res = await fetch(`${getServerApiUrl().replace(/\/$/, "")}/api/v1/challenges/${encodeURIComponent(code)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const { summary } = (await res.json()) as ChallengePlay;
      const description = `${summary.createdBy} te desafiou: ${summary.questionCount} perguntas da Bíblia (${summary.versionName}).`;
      return {
        title: summary.title,
        description,
        robots: { index: false },
        openGraph: { title: summary.title, description, type: "website" },
      };
    }
  } catch {
    // Sem a API, a página ainda abre; só a prévia do link fica genérica.
  }
  return { title: "Desafio bíblico", robots: { index: false } };
}

export default async function ChallengePage({ params }: Props) {
  const { code } = await params;
  return <ChallengePlayer code={code} />;
}
