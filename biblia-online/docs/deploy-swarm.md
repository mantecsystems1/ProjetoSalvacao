# Deploy — Docker Swarm + Traefik

O arquivo `docker/swarm/stack.yml` é um **exemplo** de stack com:

- Traefik (TLS Let’s Encrypt via challenge TLS)
- PostgreSQL, Meilisearch
- API (.NET) e Web (Next.js) com labels de roteamento

## Pré-requisitos

1. Swarm inicializado: `docker swarm init`
2. Rede overlay criada se necessário (o compose declara `biblia_public` e `biblia_internal`).
3. Imagens publicadas no registry:
   - `API_IMAGE`
   - `WEB_IMAGE`

Build local (exemplo):

```bash
docker build -f docker/backend.Dockerfile -t registry.example.com/biblia-online-api:1.0.0 .
docker build -f docker/frontend.Dockerfile \
  --build-arg NEXT_PUBLIC_API_URL=https://www.seudominio.com \
  --build-arg NEXT_PUBLIC_SITE_URL=https://www.seudominio.com \
  -t registry.example.com/biblia-online-web:1.0.0 .
```

## Variáveis sensíveis

Exporte antes do deploy:

- `DOMAIN`, `ACME_EMAIL`
- `POSTGRES_PASSWORD`, `JWT_SIGNING_KEY`, `MEILI_MASTER_KEY`
- `API_IMAGE`, `WEB_IMAGE`

## Deploy

```bash
export DOMAIN=www.seudominio.com
export ACME_EMAIL=voce@dominio.com
export API_IMAGE=registry.example.com/biblia-online-api:1.0.0
export WEB_IMAGE=registry.example.com/biblia-online-web:1.0.0
# ...

docker stack deploy -c docker/swarm/stack.yml biblia
```

## Notas Traefik v3 + Swarm

A configuração exata do provedor Swarm pode variar por versão do Traefik. Valide na documentação oficial (`providers.swarm`) e ajuste os `command:` do serviço `traefik` conforme seu cluster.

Regra importante no exemplo: o site (`web`) não captura prefixo `/api`; as rotas da API usam `PathPrefix(/api)`.

## Stack versionada no repositório (`STACK_SOURCE=repo`)

Até aqui, o deploy editava por regex o arquivo `biblia.yml` que fica no servidor (`STACK_DIR`). Agora o arquivo `docker/swarm/stack.yml` do repositório tem tudo o que a produção precisa:

- healthchecks de postgres, meilisearch, api e web;
- atualização sem queda (`order: start-first`) com rollback automático se a versão nova não ficar saudável;
- limites de memória ajustáveis (`API_MEMORY_LIMIT`, `WEB_MEMORY_LIMIT`, `MEILI_MEMORY_LIMIT`);
- `API_INTERNAL_URL` no `web`, para o SSR usar a rede interna;
- o serviço `importer`, que roda sob demanda.

Para trocar com segurança:

1. No servidor, compare o `biblia.yml` atual com `docker/swarm/stack.yml`. Leve para o repositório qualquer ajuste que só exista no servidor, como nome de rede, labels extras ou constraints de nó.
2. Confira se o `.env` do servidor define `DOMAIN`, `POSTGRES_PASSWORD`, `JWT_SIGNING_KEY` e `MEILI_MASTER_KEY`.
3. Rode um ensaio: `STACK_SOURCE=repo DRY_RUN=true bash biblia-online/scripts/deploy-biblia-swarm.sh`.
4. Se o ensaio passar, troque `STACK_SOURCE: server` por `STACK_SOURCE: repo` em `.github/workflows/deploy.yml`.

Enquanto `STACK_SOURCE=server`, nada muda no deploy atual.
