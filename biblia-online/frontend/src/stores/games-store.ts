import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MemorizeItem } from "@/lib/games";

const RECENT_CHARACTERS = 15;

type GamesState = {
  /** Versículos em memorização, com a agenda de revisão. Ficam no aparelho. */
  memorize: MemorizeItem[];
  upsertMemorize: (item: MemorizeItem) => void;
  removeMemorize: (id: string) => void;
  /** Personagens jogados por último, para não repetir logo em seguida. */
  recentCharacters: string[];
  markCharacterPlayed: (id: string) => void;
  /** Estrelas do modo kids (só neste aparelho; criança não precisa de conta). */
  kidsStars: number;
  addKidsStar: () => void;
};

export const useGamesStore = create<GamesState>()(
  persist(
    (set) => ({
      memorize: [],
      upsertMemorize: (item) =>
        set((state) => ({ memorize: [item, ...state.memorize.filter((m) => m.id !== item.id)] })),
      removeMemorize: (id) => set((state) => ({ memorize: state.memorize.filter((m) => m.id !== id) })),
      recentCharacters: [],
      markCharacterPlayed: (id) =>
        set((state) => ({
          recentCharacters: [id, ...state.recentCharacters.filter((r) => r !== id)].slice(0, RECENT_CHARACTERS),
        })),
      kidsStars: 0,
      addKidsStar: () => set((state) => ({ kidsStars: state.kidsStars + 1 })),
    }),
    { name: "biblia-online-games" },
  ),
);
