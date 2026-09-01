import Link from "next/link";
import type { Metadata } from "next";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicApiUrl } from "@/lib/env";
import type { BibleVersion } from "@/lib/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Licenças e créditos",
  description: "Fontes, licenças e créditos das versões bíblicas disponíveis na Biblia Online.",
};

async function fetchVersions(): Promise<BibleVersion[]> {
  try {
    const res = await fetch(`${getPublicApiUrl().replace(/\/$/, "")}/api/v1/versions`, {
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
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <header className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-primary">Licenças</p>
        <h1 className="text-4xl font-semibold tracking-tight">Licenças e créditos</h1>
        <p className="max-w-3xl text-base leading-7 text-muted-foreground">
          Consulte a fonte, a licença e as condições de uso de cada versão bíblica disponível.
        </p>
      </header>

      {versions.length === 0 ? (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Nenhuma versão disponível para exibir créditos no momento.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {versions.map((version) => (
            <Card key={version.id}>
              <CardHeader>
                <CardTitle>{version.name}</CardTitle>
                <CardDescription>{version.code}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {version.description ? (
                  <p className="text-sm leading-6 text-muted-foreground">{version.description}</p>
                ) : null}

                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-medium text-foreground">Licença</dt>
                    <dd className="text-muted-foreground">{version.licenseName ?? "Não informada"}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-foreground">Fonte</dt>
                    <dd className="text-muted-foreground">{version.sourceName ?? "Não informada"}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-foreground">Uso comercial</dt>
                    <dd className="text-muted-foreground">{yesNo(version.allowCommercialUse)}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-foreground">Obras derivadas</dt>
                    <dd className="text-muted-foreground">{yesNo(version.allowDerivatives)}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-foreground">Atribuição obrigatória</dt>
                    <dd className="text-muted-foreground">{yesNo(version.attributionRequired)}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-foreground">Mesma licença para derivados</dt>
                    <dd className="text-muted-foreground">{yesNo(version.shareAlikeRequired)}</dd>
                  </div>
                </dl>

                {version.copyrightNotice ? (
                  <p className="rounded-lg border bg-muted/30 p-3 text-sm leading-6 text-muted-foreground">
                    {version.copyrightNotice}
                  </p>
                ) : null}

                <div className="flex flex-wrap gap-3">
                  {version.licenseUrl ? (
                    <Link href={version.licenseUrl} className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
                      Ver licença
                    </Link>
                  ) : null}
                  {version.sourceUrl ? (
                    <Link href={version.sourceUrl} className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
                      Ver fonte
                    </Link>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
