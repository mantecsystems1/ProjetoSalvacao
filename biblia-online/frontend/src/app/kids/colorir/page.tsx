"use client";

import Link from "next/link";
import { useState } from "react";
import { KidsShell } from "@/components/kids/kids-shell";
import { ColoringCanvas } from "@/components/kids/coloring-canvas";
import { COLORING_PAGES } from "@/data/coloring";
import { readerPath } from "@/lib/routes";
import { useGameVersion } from "@/components/games/use-game-version";

export default function ColoringPage() {
  const { version } = useGameVersion();
  const [pageId, setPageId] = useState(COLORING_PAGES[0].id);
  const page = COLORING_PAGES.find((p) => p.id === pageId)!;

  return (
    <KidsShell title="Colorir">
      <div className="flex flex-wrap justify-center gap-2">
        {COLORING_PAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPageId(p.id)}
            className={`rounded-full border-4 px-4 py-2 text-base font-semibold ${p.id === pageId ? "border-amber-400 bg-amber-100 text-amber-950" : "border-border bg-card"}`}
          >
            {p.title}
          </button>
        ))}
      </div>

      {/* key: trocar de desenho começa com tudo em branco. */}
      <ColoringCanvas key={page.id} page={page} />

      <p className="text-center text-base text-muted-foreground">
        História na Bíblia:{" "}
        <Link href={readerPath(version?.code ?? "ONBV", page.passage.book, page.passage.chapter)} className="underline">
          {page.passage.label}
        </Link>
      </p>
    </KidsShell>
  );
}
