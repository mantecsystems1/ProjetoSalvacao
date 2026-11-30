"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { ERAS, JOURNEYS, PLACES_BY_ID, type Place } from "@/data/journeys";
import { readerPath } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useGameVersion } from "@/components/games/use-game-version";

// O Leaflet usa window: o mapa só é montado no navegador.
const BibleMap = dynamic(() => import("@/components/maps/bible-map"), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-2xl bg-muted sm:h-[520px]" />,
});

type Mode = { kind: "journey"; id: string } | { kind: "era"; id: string };

export function MapsExplorer() {
  const { version } = useGameVersion();
  const versionCode = version?.code ?? "ONBV";
  const [mode, setMode] = useState<Mode>({ kind: "journey", id: JOURNEYS[0].id });
  const [selected, setSelected] = useState<string | null>(null);

  const journey = mode.kind === "journey" ? JOURNEYS.find((j) => j.id === mode.id)! : null;
  const era = mode.kind === "era" ? ERAS.find((e) => e.id === mode.id)! : null;

  const { points, route } = useMemo(() => {
    if (journey) {
      const seen = new Map<string, number[]>();
      journey.stops.forEach((stop, i) => seen.set(stop.place, [...(seen.get(stop.place) ?? []), i + 1]));
      return {
        points: [...seen.entries()].map(([id, numbers]) => ({
          place: PLACES_BY_ID.get(id)!,
          label: `${numbers.join(", ")}. ${PLACES_BY_ID.get(id)!.name}`,
          selected: id === selected,
        })),
        route: journey.stops.map((stop) => PLACES_BY_ID.get(stop.place)!),
      };
    }
    return {
      points: era!.places.map((id) => ({ place: PLACES_BY_ID.get(id)!, label: PLACES_BY_ID.get(id)!.name, selected: id === selected })),
      route: undefined,
    };
  }, [journey, era, selected]);

  const color = journey?.color ?? "#b45309";

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="font-display text-4xl font-extrabold tracking-tight">Mapas bíblicos</h1>
        <p className="max-w-3xl text-muted-foreground">
          Veja por onde passaram Abraão, Moisés, Jesus e Paulo. Cada parada leva ao versículo. Pontos com contorno tracejado têm
          localização debatida entre os estudiosos.
        </p>
      </header>

      <nav aria-label="Viagens" className="flex flex-wrap gap-2">
        {JOURNEYS.map((j) => (
          <button
            key={j.id}
            type="button"
            onClick={() => {
              setMode({ kind: "journey", id: j.id });
              setSelected(null);
            }}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition",
              journey?.id === j.id ? "border-transparent text-white" : "border-border hover:border-amber-500/50",
            )}
            style={journey?.id === j.id ? { backgroundColor: j.color } : undefined}
          >
            {j.title}
          </button>
        ))}
      </nav>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <BibleMap points={points} route={route} color={color} onSelect={(p: Place) => setSelected(p.id)} />

        <aside className="space-y-3">
          {journey ? (
            <>
              <div>
                <h2 className="font-display text-xl font-bold">{journey.title}</h2>
                <p className="text-sm text-muted-foreground">{journey.summary}</p>
              </div>
              <ol className="max-h-[460px] space-y-2 overflow-y-auto pr-1">
                {journey.stops.map((stop, i) => {
                  const place = PLACES_BY_ID.get(stop.place)!;
                  return (
                    <li
                      key={`${stop.place}-${i}`}
                      className={cn(
                        "rounded-xl border p-3 text-sm",
                        selected === stop.place ? "border-amber-500/60 bg-amber-500/10" : "border-border/80 bg-card",
                      )}
                    >
                      <button type="button" onClick={() => setSelected(stop.place)} className="w-full text-left">
                        <span className="font-semibold">
                          {i + 1}. {place.name}
                          {place.confident ? "" : " (local aproximado)"}
                        </span>
                        <span className="block text-muted-foreground">{stop.note}</span>
                      </button>
                      <Link
                        href={`${readerPath(versionCode, stop.book, stop.chapter)}#v${stop.verse}`}
                        className="mt-1 inline-block text-xs text-amber-700 underline-offset-4 hover:underline dark:text-amber-400"
                      >
                        {stop.bookTitle} {stop.chapter}:{stop.verse}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </>
          ) : era ? (
            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold">{era.title}</h2>
              <p className="text-sm font-medium text-amber-700 dark:text-amber-400">{era.period}</p>
              <p className="text-sm text-muted-foreground">{era.description}</p>
              <ul className="flex flex-wrap gap-1.5 pt-1">
                {era.places.map((id) => (
                  <li key={id}>
                    <a
                      href={PLACES_BY_ID.get(id)!.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block rounded-full border border-border px-2.5 py-0.5 text-xs hover:border-amber-500/50"
                    >
                      {PLACES_BY_ID.get(id)!.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Linha do tempo</h2>
        <p className="text-sm text-muted-foreground">Datas aproximadas; há mais de uma cronologia aceita. Toque num período para ver os lugares.</p>
        <ol className="flex gap-3 overflow-x-auto pb-2">
          {ERAS.map((e) => (
            <li key={e.id} className="min-w-[180px] flex-1">
              <button
                type="button"
                onClick={() => {
                  setMode({ kind: "era", id: e.id });
                  setSelected(null);
                }}
                className={cn(
                  "h-full w-full rounded-xl border p-3 text-left transition",
                  era?.id === e.id ? "border-amber-500/60 bg-amber-500/10" : "border-border/80 bg-card hover:border-amber-500/40",
                )}
              >
                <span className="block text-xs font-semibold text-amber-700 dark:text-amber-400">{e.period}</span>
                <span className="block font-semibold">{e.title}</span>
                <span className="block text-xs text-muted-foreground">{e.description}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <p className="text-xs text-muted-foreground">
        Coordenadas dos lugares:{" "}
        <a href="https://www.openbible.info/geo/" className="underline" target="_blank" rel="noopener noreferrer">
          OpenBible.info
        </a>
        , licença{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" className="underline" target="_blank" rel="noopener noreferrer">
          CC BY 4.0
        </a>
        . Mapa base: © colaboradores do OpenStreetMap.
      </p>
    </div>
  );
}
