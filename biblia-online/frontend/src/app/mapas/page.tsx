import type { Metadata } from "next";
import { MapsExplorer } from "./maps-explorer";

export const metadata: Metadata = {
  title: "Mapas bíblicos",
  description: "Viagens de Paulo, o êxodo, a jornada de Abraão e a vida de Jesus no mapa, com a linha do tempo e os versículos de cada lugar.",
};

export default function MapsPage() {
  return <MapsExplorer />;
}
