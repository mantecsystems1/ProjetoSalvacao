# Guia de Produção

Este guia resume o mínimo operacional para publicar o projeto com segurança.

## Antes do deploy

- Definir `ASPNETCORE_ENVIRONMENT=Production`.
- Definir `ConnectionStrings__Postgres` apontando para o PostgreSQL de produção.
- Definir `Jwt__SigningKey` com valor forte, secreto e diferente do exemplo.
- Administradores não vêm mais da configuração: marque a conta no banco (veja "Administração" abaixo).
- Definir `Meilisearch__Url` e `Meilisearch__ApiKey` com chave real.
- Definir `Cors__Origins__0` com a URL pública do frontend.
- Manter `Swagger__Enabled=false`, salvo em ambiente protegido.

## Banco de dados

O schema oficial vem das migrations em `backend/src/BibliaOnline.Infrastructure/Persistence/Migrations`.

Ordem recomendada:

1. Aplicar migrations EF no PostgreSQL.
2. Rodar o importador em `imports`.
3. Reindexar o Meilisearch com conta admin.
4. Validar `/health` e `/health/db`.

## Conteúdo bíblico

Versões preparadas:

- `ONBV`: português, CC BY-SA 4.0, exige atribuição e compartilhamento pela mesma licença.
- `WEB`: inglês, domínio público.
- `BSB`: inglês, domínio público.

Antes de publicar, confirme se a página `/licencas` está acessível e se cada versão importada exibe licença, fonte e aviso de direitos.

## Pós-deploy

- Verificar login e criação de conta.
- Verificar leitura de capítulo em `/read/{versionCode}/{bookSlug}/{chapter}`.
- Verificar favoritos e histórico autenticados.
- Verificar busca com Meilisearch ativo.
- Verificar que `/api/v1/admin/search/reindex` exige usuário admin.
- Verificar que Swagger não fica público por padrão.

## Deploy automático

O workflow `.github/workflows/deploy.yml` faz deploy automático da stack `biblia` no servidor com runner self-hosted quando há push na branch `main`.

O runner do servidor foi encontrado apontando para a organização `mantecsystems1`; portanto este workflow precisa estar no repositório usado por esse runner para disparar automaticamente.

Fluxo executado:

1. Testes do backend.
2. Validação, lint e build do frontend.
3. Testes, build e validação do importador bíblico.
4. Build das imagens `mantecsystems/biblia-api:${GITHUB_SHA}`, `mantecsystems/biblia-web:${GITHUB_SHA}` e `mantecsystems/biblia-importer:${GITHUB_SHA}`.
5. Push das imagens para o registry.
6. Sincronização de `biblia-online/imports` para `/opt/biblia/imports`.
7. Atualização das imagens em `/home/lemuel/stacks/05-apps/biblia/biblia.yml`.
8. `docker stack deploy --with-registry-auth`.
9. Execução controlada do serviço `biblia_importer`.
10. Reinício da API para reindexar o Meilisearch após a importação.

O serviço `biblia_importer` usa uma imagem própria com dependências já instaladas e TypeScript compilado. Ele não executa `npm install` dentro da stack de produção.

Secrets usados no GitHub:

- `DOCKER_USER`
- `DOCKER_PASSWORD`

## Validação local

A importação end-to-end foi validada em PostgreSQL local via Docker em 2026-09-01. Para repetir:

```bash
docker compose up -d postgres meilisearch
cd imports
npm run validate
npm run import
```

Resultado esperado:

- `ONBV`: 31105 versículos.
- `WEB`: 31103 versículos.
- `BSB`: 30969 versículos.
- Meilisearch: 93177 documentos ativos após reindexação.

A API reindexa a busca sozinha em segundo plano quando o conteúdo muda (nova importação ou versão ativada/desativada). A busca continua respondendo durante a reindexação, porque o índice novo só substitui o antigo no final.

## Administração

O cadastro nunca cria administradores. Para promover uma conta já cadastrada:

```sql
UPDATE users SET "IsAdmin" = true WHERE "Email" = 'seu-email@dominio.com';
```

A pessoa precisa sair e entrar de novo para receber o novo token. Com isso, ela pode chamar `POST /api/v1/admin/search/reindex` para forçar uma reindexação completa. Se `ADMIN_REINDEX_KEY` estiver definida, o cabeçalho `X-Admin-Key` também é exigido.

## Sessão

O token de acesso vale 24 horas por padrão (`Jwt__AccessTokenMinutes=1440`).
