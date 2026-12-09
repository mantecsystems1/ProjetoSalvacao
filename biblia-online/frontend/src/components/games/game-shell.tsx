"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { BibleVersion } from "@/lib/types";

/** Moldura comum das telas de jogo: voltar, título, descrição e troca de versão. */
export function GameShell({
  title,
  description,
  versions,
  version,
  onVersionChange,
  children,
}: {
  title: string;
  description: string;
  versions?: BibleVersion[];
  version?: BibleVersion;
  onVersionChange?: (code: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <Link href="/jogos" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Jogos
      </Link>

      <header className="space-y-2">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
        {versions && versions.length > 1 && version && onVersionChange ? (
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Versão
            <select
              value={version.code}
              onChange={(e) => onVersionChange(e.target.value)}
              className="rounded-md border border-border bg-background px-2 py-1 text-foreground"
            >
              {versions.map((v) => (
                <option key={v.id} value={v.code}>
                  {v.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </header>

      {children}
    </div>
  );
}
