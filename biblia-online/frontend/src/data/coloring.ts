/**
 * Desenhos para colorir do Bíblia Kids, feitos para este site (formas simples em SVG).
 * Cada região é uma área fechada que a criança pinta tocando nela; "lines" são só traços.
 * Ordem importa: as regiões de fundo vêm primeiro.
 */

export type ColoringRegion = { id: string; d: string };

export type ColoringPage = {
  id: string;
  title: string;
  passage: { book: string; bookTitle: string; chapter: number; label: string };
  regions: ColoringRegion[];
  lines?: string[];
};

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
/** Faixa de arco-íris entre dois raios, centrada em (cx, cy). */
const band = (cx: number, cy: number, outer: number, inner: number) =>
  `M${cx - outer} ${cy}A${outer} ${outer} 0 0 1 ${cx + outer} ${cy}L${cx + inner} ${cy}A${inner} ${inner} 0 0 0 ${cx - inner} ${cy}Z`;

export const COLORING_PAGES: ColoringPage[] = [
  {
    id: "arca-de-noe",
    title: "A arca de Noé",
    passage: { book: "genesis", bookTitle: "Gênesis", chapter: 9, label: "Gênesis 9:12-16" },
    regions: [
      { id: "ceu", d: rect(0, 0, 400, 300) },
      { id: "arco-1", d: band(200, 235, 170, 150) },
      { id: "arco-2", d: band(200, 235, 150, 130) },
      { id: "arco-3", d: band(200, 235, 130, 110) },
      { id: "arco-4", d: band(200, 235, 110, 90) },
      { id: "sol", d: circle(355, 45, 28) },
      { id: "nuvem", d: "M20 70a20 20 0 0 1 35-15a25 25 0 0 1 45 5a18 18 0 0 1 5 35h-80a18 18 0 0 1-5-25Z" },
      { id: "mar", d: "M0 245q25-15 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V300H0Z" },
      { id: "casco", d: "M70 205h260l-35 50H105Z" },
      { id: "casa", d: rect(135, 155, 130, 50) },
      { id: "telhado", d: "M125 155L200 115L275 155Z" },
      { id: "janela-1", d: rect(155, 168, 24, 22) },
      { id: "janela-2", d: rect(221, 168, 24, 22) },
      { id: "porta", d: rect(188, 172, 24, 33) },
      { id: "pomba", d: "M300 95q12-14 26-4q10-8 20 2q-8 2-12 8q-14 10-34-6Z" },
    ],
    lines: ["M80 225h240", "M90 240h220"],
  },
  {
    id: "jonas-e-o-peixe",
    title: "Jonas e o grande peixe",
    passage: { book: "jonah", bookTitle: "Jonas", chapter: 1, label: "Jonas 1:17–2:10" },
    regions: [
      { id: "ceu", d: rect(0, 0, 400, 110) },
      { id: "mar", d: "M0 110q25-12 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V300H0Z" },
      { id: "sol", d: circle(55, 50, 26) },
      { id: "barco", d: "M230 95h120l-18 28h-84Z" },
      { id: "vela", d: "M290 30v62h45Z" },
      { id: "peixe", d: ellipse(185, 205, 125, 62) },
      { id: "cauda", d: "M300 205l65-45v90Z" },
      { id: "barbatana", d: "M170 145q30-35 60 0Z" },
      { id: "olho", d: circle(110, 190, 11) },
      { id: "bolha-1", d: circle(60, 160, 8) },
      { id: "bolha-2", d: circle(45, 135, 6) },
      { id: "alga", d: "M350 300q-15-30 0-55q15 25 0 55Z" },
    ],
    lines: ["M70 220q25 15 55 5", "M290 30v65"],
  },
  {
    id: "manjedoura",
    title: "Jesus na manjedoura",
    passage: { book: "luke", bookTitle: "Lucas", chapter: 2, label: "Lucas 2:7-14" },
    regions: [
      { id: "ceu", d: rect(0, 0, 400, 270) },
      { id: "estrela", d: "M200 18l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3Z" },
      { id: "chao", d: rect(0, 270, 400, 30) },
      { id: "telhado", d: "M75 150L200 95L325 150Z" },
      { id: "estabulo", d: rect(95, 150, 210, 120) },
      { id: "porta", d: rect(140, 175, 120, 95) },
      { id: "manjedoura", d: "M155 235h90l-14 30h-62Z" },
      { id: "palha", d: "M158 235q20-14 42-4q22-10 42 4Z" },
      { id: "bebe", d: ellipse(200, 228, 22, 9) },
      { id: "rosto", d: circle(180, 222, 9) },
    ],
    lines: ["M30 60l6 6M36 60l-6 6", "M350 40l6 6M356 40l-6 6", "M320 90l5 5M325 90l-5 5"],
  },
  {
    id: "ovelha-do-pastor",
    title: "O Senhor é o meu pastor",
    passage: { book: "psalms", bookTitle: "Salmos", chapter: 23, label: "Salmo 23" },
    regions: [
      { id: "ceu", d: rect(0, 0, 400, 300) },
      { id: "sol", d: circle(340, 55, 30) },
      { id: "morro", d: "M0 210q100-60 200-10t200-20V300H0Z" },
      { id: "tronco", d: rect(60, 120, 22, 95) },
      { id: "copa", d: circle(71, 105, 48) },
      { id: "la-1", d: circle(205, 205, 30) },
      { id: "la-2", d: circle(245, 195, 32) },
      { id: "la-3", d: circle(285, 207, 28) },
      { id: "la-4", d: circle(245, 225, 30) },
      { id: "cabeca", d: ellipse(178, 195, 18, 24) },
      { id: "perna-1", d: rect(222, 245, 10, 30) },
      { id: "perna-2", d: rect(262, 245, 10, 30) },
      { id: "flor", d: circle(120, 265, 9) },
      { id: "flor-2", d: circle(340, 260, 9) },
    ],
    lines: ["M120 274v20", "M340 269v22"],
  },
];

/** Cores grandes e alegres para a paleta. */
export const COLORING_PALETTE = [
  "#ef4444", "#f97316", "#facc15", "#22c55e", "#14b8a6", "#3b82f6", "#8b5cf6", "#ec4899",
  "#a16207", "#78716c", "#ffffff", "#111827",
];
