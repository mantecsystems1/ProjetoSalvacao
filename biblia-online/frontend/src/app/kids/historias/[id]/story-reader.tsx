"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import type { Story } from "@/data/stories";
import { readerPath } from "@/lib/routes";
import { useGameVersion } from "@/components/games/use-game-version";
import { useGamesStore } from "@/stores/games-store";

export function StoryReader({ story, nextId }: { story: Story; nextId: string }) {
  const { version } = useGameVersion();
  const addStar = useGamesStore((s) => s.addKidsStar);
  const [page, setPage] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [finished, setFinished] = useState(false);
  const last = page === story.pages.length - 1;

  // Para a narração ao trocar de página ou sair da história.
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  useEffect(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, [page]);

  function speak() {
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(story.pages[page]);
    utterance.lang = "pt-BR";
    utterance.rate = 0.9;
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("pt"));
    if (voice) utterance.voice = voice;
    utterance.onend = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utterance);
  }

  function next() {
    if (!last) {
      setPage((p) => p + 1);
      return;
    }
    if (!finished) addStar();
    setFinished(true);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-8 text-lg">
      <Link href="/kids/historias" className="inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-base font-semibold">
        <ArrowLeft className="size-5" /> Histórias
      </Link>

      <h1 className="text-center font-display text-4xl font-extrabold tracking-tight">{story.title}</h1>

      <figure className="space-y-1">
        <Image
          src={story.image}
          alt={`Ilustração: ${story.title}`}
          width={500}
          height={570}
          priority
          className="mx-auto w-full max-w-md rounded-3xl border-4 border-border shadow"
        />
        <figcaption className="text-center text-xs text-muted-foreground">
          “{story.credit.title}”, Providence Lithograph Company, {story.credit.year}.{" "}
          <a href={story.credit.url} target="_blank" rel="noopener noreferrer" className="underline">
            Domínio público
          </a>
        </figcaption>
      </figure>

      {!finished ? (
        <div className="space-y-4">
          <p className="rounded-3xl bg-muted p-5 font-serif text-2xl leading-relaxed">{story.pages[page]}</p>
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={speak}
              className="inline-flex items-center gap-2 rounded-full border-4 border-sky-300 bg-sky-100 px-5 py-3 font-semibold text-sky-950 dark:border-sky-700 dark:bg-sky-900/40 dark:text-sky-50"
            >
              {speaking ? <VolumeX className="size-6" /> : <Volume2 className="size-6" />}
              {speaking ? "Parar" : "Ouvir"}
            </button>
            <span className="text-base text-muted-foreground" aria-live="polite">
              {page + 1} de {story.pages.length}
            </span>
          </div>
          <div className="flex gap-3">
            {page > 0 ? (
              <button type="button" onClick={() => setPage((p) => p - 1)} className="flex-1 rounded-full bg-muted px-6 py-4 font-display text-2xl font-bold">
                Voltar
              </button>
            ) : null}
            <button type="button" onClick={next} className="flex-1 rounded-full bg-amber-500 px-6 py-4 font-display text-2xl font-bold text-white shadow active:scale-95">
              {last ? "Terminei!" : "Continuar"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 rounded-3xl border-4 border-amber-300 bg-amber-100 p-6 text-center text-amber-950 dark:border-amber-600 dark:bg-amber-900/40 dark:text-amber-50">
          <p className="font-display text-3xl font-extrabold">Você ganhou uma estrela!</p>
          <p className="text-xl">
            <strong>Para pensar:</strong> {story.question}
          </p>
          <p className="text-base">
            Leia na Bíblia:{" "}
            <Link href={readerPath(version?.code ?? "ONBV", story.passage.book, story.passage.chapter)} className="font-semibold underline">
              {story.passage.label}
            </Link>
          </p>
          <Link href={`/kids/historias/${nextId}`} className="inline-block rounded-full bg-amber-500 px-8 py-3 font-display text-2xl font-bold text-white shadow">
            Próxima história
          </Link>
        </div>
      )}
    </div>
  );
}
