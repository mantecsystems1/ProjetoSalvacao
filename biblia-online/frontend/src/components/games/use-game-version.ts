"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import type { BibleVersion } from "@/lib/types";
import { useBibleStore } from "@/stores/bible-store";

const PREFERRED = ["ONBV", "BLIVRE"];

/** Versão usada nos jogos: a escolhida pela pessoa no site, senão uma em português. */
export function useGameVersion() {
  const selectedCode = useBibleStore((s) => s.selectedVersionCode);
  const setSelectedCode = useBibleStore((s) => s.setSelectedVersionCode);

  const versions = useQuery({
    queryKey: ["versions"],
    queryFn: async () => (await api.get<BibleVersion[]>("/versions")).data,
    staleTime: 10 * 60 * 1000,
  });

  const list = versions.data ?? [];
  const version =
    list.find((v) => v.code === selectedCode) ??
    PREFERRED.map((code) => list.find((v) => v.code.toUpperCase() === code)).find(Boolean) ??
    list[0];

  return { versions: list, version, setVersionCode: setSelectedCode, isLoading: versions.isLoading, isError: versions.isError };
}
