export type HighlightPart = { text: string; marked: boolean };

/**
 * Quebra o texto destacado pelo Meilisearch ("... <mark>amor</mark> ...") em partes,
 * para renderizar com elementos React em vez de innerHTML. Qualquer outra tag fica como texto.
 */
export function splitMarked(formatted: string): HighlightPart[] {
  const parts: HighlightPart[] = [];
  const pattern = /<mark>([\s\S]*?)<\/mark>/g;
  let last = 0;

  for (const match of formatted.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > last) parts.push({ text: formatted.slice(last, start), marked: false });
    if (match[1]) parts.push({ text: match[1], marked: true });
    last = start + match[0].length;
  }

  if (last < formatted.length) parts.push({ text: formatted.slice(last), marked: false });
  return parts;
}
