import Link from "next/link";
import type { Metadata } from "next";
import { Shield, ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getServerApiUrl } from "@/lib/env";
import type { BibleVersion } from "@/lib/types";
import { cn } from "@/lib/utils";
import { STORIES } from "@/data/stories";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Licenças e créditos · Bíblia Online",
  description: "Fontes, licenças e créditos das versões bíblicas disponíveis na Bíblia Online.",
};

async function fetchVersions(): Promise<BibleVersion[]> {
  try {
    const res = await fetch(`${getServerApiUrl().replace(/\/$/, "")}/api/v1/versions`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 600 },
    });
    if (!res.ok) return [];
    return (await res.json()) as BibleVersion[];
  } catch {
    return [];
  }
}

function yesNo(value: boolean) {
  return value ? "Sim" : "Não";
}

export default async function LicensesPage() {
  const versions = await fetchVersions();

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-300">
          <Shield className="size-3.5" /> Licenças & Direitos
        </div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Licenças e Fontes Autorais
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Consulte a procedência, os termos de licença e as permissões de uso de cada versão bíblica disponível na plataforma.
        </p>
      </header>

      {versions.length === 0 ? (
        <Card className="p-8 text-center border-amber-500/20 bg-card/80">
          <CardContent className="p-0 text-sm text-muted-foreground">
            Nenhuma versão disponível para exibir créditos no momento.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {versions.map((version) => (
            <Card
              key={version.id}
              className="group border-amber-500/20 bg-card/80 transition hover:border-amber-500/40 hover:shadow-md"
            >
              <CardHeader className="space-y-2 pb-2">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-700 ring-1 ring-amber-500/30 dark:bg-amber-400/15 dark:text-amber-300">
                    {version.code}
                  </span>
                </div>
                <CardTitle className="font-display text-2xl font-bold text-foreground">
                  {version.name}
                </CardTitle>
                {version.description && (
                  <CardDescription className="text-sm leading-relaxed text-muted-foreground">
                    {version.description}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <dl className="grid gap-2 text-xs sm:grid-cols-2 rounded-xl border border-border/60 bg-background/60 p-3.5">
                  <div>
                    <dt className="font-semibold text-muted-foreground uppercase tracking-wider">Licença</dt>
                    <dd className="font-bold text-foreground mt-0.5">{version.licenseName ?? "Não informada"}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-muted-foreground uppercase tracking-wider">Fonte</dt>
                    <dd className="font-bold text-foreground mt-0.5">{version.sourceName ?? "Não informada"}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-muted-foreground uppercase tracking-wider">Uso Comercial</dt>
                    <dd className="font-medium text-foreground mt-0.5">{yesNo(version.allowCommercialUse)}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-muted-foreground uppercase tracking-wider">Obras Derivadas</dt>
                    <dd className="font-medium text-foreground mt-0.5">{yesNo(version.allowDerivatives)}</dd>
                  </div>
                </dl>

                {version.copyrightNotice && (
                  <p className="rounded-xl border border-border/60 bg-muted/30 p-3 text-xs italic text-muted-foreground">
                    {version.copyrightNotice}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 pt-2 border-t border-border/50">
                  {version.licenseUrl && (
                    <Link
                      href={version.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ size: "sm", variant: "outline" }),
                        "gap-1.5 rounded-full border-amber-500/30 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10",
                      )}
                    >
                      <ExternalLink className="size-3.5" /> Ver Licença
                    </Link>
                  )}
                  {version.sourceUrl && (
                    <Link
                      href={version.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ size: "sm", variant: "outline" }),
                        "gap-1.5 rounded-full border-amber-500/30 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/10",
                      )}
                    >
                      <ExternalLink className="size-3.5" /> Ver Fonte
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <section className="space-y-2 rounded-2xl border border-border/80 bg-card p-5 text-sm">
        <h2 className="font-display text-xl font-bold">Mapas</h2>
        <p className="text-muted-foreground">
          As coordenadas dos lugares bíblicos vêm do{" "}
          <a href="https://www.openbible.info/geo/" target="_blank" rel="noopener noreferrer" className="underline">
            OpenBible.info Bible Geocoding Data
          </a>
          , licença{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline">
            Creative Commons Atribuição 4.0
          </a>
          . Selecionamos 68 lugares e traduzimos os nomes. O mapa base é do{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">
            OpenStreetMap
          </a>
          .
        </p>
      </section>

      <section className="space-y-2 rounded-2xl border border-border/80 bg-card p-5 text-sm">
        <h2 className="font-display text-xl font-bold">Ilustrações das histórias</h2>
        <p className="text-muted-foreground">
          As ilustrações das histórias do Bíblia Kids são cartões bíblicos da Providence Lithograph Company, publicados nos
          Estados Unidos entre 1898 e 1907 e hoje em domínio público. Cópias obtidas no Wikimedia Commons:
        </p>
        <ul className="grid gap-1 text-muted-foreground sm:grid-cols-2">
          {STORIES.map((story) => (
            <li key={story.id}>
              <a href={story.credit.url} target="_blank" rel="noopener noreferrer" className="underline">
                “{story.credit.title}” ({story.credit.year})
              </a>
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground">Os desenhos para colorir foram feitos para este site. Os textos das histórias são recontados para crianças.</p>
      </section>
    </div>
  );
}

