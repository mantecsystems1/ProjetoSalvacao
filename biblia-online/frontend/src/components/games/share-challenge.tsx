"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { challengePath, shareText, type ChallengeSummary } from "@/lib/challenges-api";

/** Link do desafio com botões de copiar, compartilhar (celular) e WhatsApp. */
export function ShareChallenge({ summary }: { summary: ChallengeSummary }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window === "undefined" ? challengePath(summary.code) : `${window.location.origin}${challengePath(summary.code)}`;
  const text = shareText(summary, url);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sem permissão de área de transferência: o link continua visível para copiar à mão.
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-xl border border-border bg-background p-2">
        <code className="min-w-0 flex-1 truncate px-2 text-sm">{url}</code>
        <Button size="sm" variant="outline" onClick={copy} aria-label="Copiar link do desafio">
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? "Copiado" : "Copiar"}
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {canShare ? (
          <Button size="sm" variant="outline" onClick={() => navigator.share({ title: summary.title, text, url }).catch(() => undefined)}>
            <Share2 className="size-4" /> Compartilhar
          </Button>
        ) : null}
        <a
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-8 items-center rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted"
        >
          Enviar no WhatsApp
        </a>
      </div>
    </div>
  );
}
