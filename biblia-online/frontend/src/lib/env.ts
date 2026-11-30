/** URL da API usada pelo navegador (pública, embutida no bundle no build). */
export function getPublicApiUrl() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
}

/**
 * URL da API usada no servidor (SSR, sitemap). Em produção aponta para a rede interna
 * do Docker (ex.: http://api:8080), sem sair pela internet e voltar pelo proxy.
 * Lida em tempo de execução, então pode mudar sem novo build.
 */
export function getServerApiUrl() {
  return process.env.API_INTERNAL_URL || getPublicApiUrl();
}

export function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}
