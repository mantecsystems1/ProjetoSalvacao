"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { LatLngBoundsExpression, LatLngTuple } from "leaflet";
import type { Place } from "@/data/journeys";

// Pode ser trocado por outro provedor de mapas (ex.: um com chave própria) sem mudar código.
const TILE_URL = process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Lugares: <a href="https://www.openbible.info/geo/">OpenBible.info</a> (CC BY 4.0)';

export type MapPoint = { place: Place; label: string; selected?: boolean };

function FitBounds({ points }: { points: LatLngTuple[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) map.setView(points[0], 8);
    else map.fitBounds(points as LatLngBoundsExpression, { padding: [30, 30] });
  }, [map, points]);
  return null;
}

/** Mapa com os pontos (numerados) e, opcionalmente, a rota ligando-os na ordem. */
export default function BibleMap({
  points,
  route,
  color = "#b45309",
  onSelect,
}: {
  points: MapPoint[];
  route?: Place[];
  color?: string;
  onSelect?: (place: Place) => void;
}) {
  const positions = points.map((p) => [p.place.lat, p.place.lon] as LatLngTuple);
  const routePositions = route?.map((p) => [p.lat, p.lon] as LatLngTuple);

  return (
    <MapContainer
      center={[31.78, 35.23]}
      zoom={6}
      scrollWheelZoom={false}
      className="h-[420px] w-full overflow-hidden rounded-2xl border border-border/80 sm:h-[520px]"
    >
      <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
      <FitBounds points={positions} />
      {routePositions && routePositions.length > 1 ? (
        <Polyline positions={routePositions} pathOptions={{ color, weight: 3, dashArray: "6 6" }} />
      ) : null}
      {points.map(({ place, label, selected }) => (
        <CircleMarker
          // "selected" na chave recria o marcador: o react-leaflet não atualiza "permanent" depois de montado.
          key={`${place.id}-${label}-${selected ? 1 : 0}`}
          center={[place.lat, place.lon]}
          radius={selected ? 10 : 7}
          pathOptions={{
            color,
            weight: 2,
            fillColor: selected ? color : "#ffffff",
            fillOpacity: 0.9,
            // Lugar com localização debatida: contorno tracejado.
            dashArray: place.confident ? undefined : "3 3",
          }}
          eventHandlers={onSelect ? { click: () => onSelect(place) } : undefined}
        >
          {/* Com muitos pontos, os nomes fixos se sobrepõem: aparecem só ao passar o dedo/mouse ou no ponto escolhido. */}
          <Tooltip direction="top" offset={[0, -6]} permanent={points.length <= 7 || selected}>
            {label}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
