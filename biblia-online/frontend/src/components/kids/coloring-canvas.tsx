"use client";

import { useRef, useState } from "react";
import { COLORING_PALETTE, type ColoringPage } from "@/data/coloring";

/** Desenho em SVG: toque numa área para pintar com a cor escolhida. */
export function ColoringCanvas({ page }: { page: ColoringPage }) {
  const [color, setColor] = useState(COLORING_PALETTE[0]);
  const [fills, setFills] = useState<Record<string, string>>({});
  const svgRef = useRef<SVGSVGElement>(null);

  function download() {
    const svg = svgRef.current;
    if (!svg) return;
    // Converte o SVG em PNG para a criança guardar ou imprimir o desenho pintado.
    const data = new XMLSerializer().serializeToString(svg);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 900;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const link = document.createElement("a");
      link.download = `${page.id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(data)}`;
  }

  return (
    <div className="space-y-4">
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 400 300"
        role="img"
        aria-label={`Desenho para colorir: ${page.title}`}
        className="w-full touch-manipulation rounded-3xl border-4 border-border bg-white"
      >
        {page.regions.map((region) => (
          <path
            key={region.id}
            d={region.d}
            fill={fills[region.id] ?? "#ffffff"}
            stroke="#1f2937"
            strokeWidth={2.5}
            strokeLinejoin="round"
            className="cursor-pointer"
            onClick={() => setFills((f) => ({ ...f, [region.id]: color }))}
          />
        ))}
        {page.lines?.map((d) => (
          <path key={d} d={d} fill="none" stroke="#1f2937" strokeWidth={2.5} strokeLinecap="round" pointerEvents="none" />
        ))}
      </svg>

      <div role="radiogroup" aria-label="Cores" className="flex flex-wrap justify-center gap-2">
        {COLORING_PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={c === color}
            aria-label={`Cor ${c}`}
            onClick={() => setColor(c)}
            className={`size-11 rounded-full border-4 transition active:scale-90 ${c === color ? "border-foreground scale-110" : "border-border"}`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => setFills({})} className="rounded-full bg-muted px-6 py-3 text-lg font-semibold">
          Apagar tudo
        </button>
        <button type="button" onClick={download} className="rounded-full bg-sky-500 px-6 py-3 text-lg font-semibold text-white">
          Baixar desenho
        </button>
      </div>
    </div>
  );
}
