"use client";

import { Button } from "@/components/ui/button";

/** Falha temporária (API fora do ar). Responde 500, que o Google trata como temporário, em vez de 404. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-20 text-center">
      <h1 className="font-display text-3xl font-semibold">Não foi possível carregar esta página</h1>
      <p className="text-muted-foreground">O servidor está com uma instabilidade momentânea. Tente de novo em alguns instantes.</p>
      <Button onClick={() => reset()}>Tentar de novo</Button>
    </div>
  );
}
