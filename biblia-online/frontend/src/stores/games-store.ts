import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MemorizeItem } from "@/lib/games";

type GamesState = {
  /** Versículos em memorização, com a agenda de revisão. Ficam no aparelho. */
  memorize: MemorizeItem[];
  upsertMemorize: (item: MemorizeItem) => void;
  removeMemorize: (id: string) => void;
};

export const useGamesStore = create<GamesState>()(
  persist(
    (set) => ({
      memorize: [],
      upsertMemorize: (item) =>
        set((state) => ({ memorize: [item, ...state.memorize.filter((m) => m.id !== item.id)] })),
      removeMemorize: (id) => set((state) => ({ memorize: state.memorize.filter((m) => m.id !== id) })),
    }),
    { name: "biblia-online-games" },
  ),
);
