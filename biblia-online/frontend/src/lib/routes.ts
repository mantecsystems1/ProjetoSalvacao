/** Rota oficial de leitura. Todas as outras formas antigas redirecionam para ela. */
export function readerPath(versionCode: string, bookSlug: string, chapter: number) {
  return `/read/${encodeURIComponent(versionCode)}/${encodeURIComponent(bookSlug)}/${chapter}`;
}

export function bookPath(versionCode: string, bookSlug: string) {
  return `/livros/${encodeURIComponent(versionCode)}/${encodeURIComponent(bookSlug)}`;
}
