# Status PDCA

## Fase 1 — Fundação

Status: concluída em 2026-08-31.

Plan:

- Corrigir origem única do schema.
- Declarar backend ativo.
- Separar configuração local de produção.

Do:

- Removido o mount de `init.sql` em `docker-compose.yml`.
- Compose local ajustado para `ASPNETCORE_ENVIRONMENT=Development`.
- Backend passou a receber `IHostEnvironment` na infraestrutura.
- Produção passou a rejeitar secrets de desenvolvimento para JWT e Meilisearch.
- README, `database/README.md` e `backend/README.md` atualizados.

Check:

- `dotnet build backend/BibliaOnline.sln --no-restore`: sucesso.
- `docker compose config`: sucesso.
- Startup em `Production` sem launch profile e com secret padrão: falha explicitamente antes de conectar ao banco.

Act:

- Avançar para Fase 2 com schema EF como fonte única e backend ativo definido.

## Fase 2 — Domínio Bíblia e Conteúdo

Status: concluída parcialmente em 2026-08-31.

Plan:

- Adicionar metadados de licença às versões bíblicas.
- Corrigir o importador para exigir licença/fonte.
- Preparar importação inicial de ONBV, WEB e BSB.

Do:

- Campos de licença/fonte adicionados ao modelo `BibleVersion`.
- DTO de versão atualizado.
- Migration EF `AddBibleVersionLicenseMetadata` gerada.
- Página pública `/licencas` criada.
- Link `Licenças` adicionado ao cabeçalho.
- Pacotes USFM oficiais ONBV e WEB baixados para `imports/raw`.
- Catálogo do importador atualizado para ONBV, WEB e BSB.

Check:

- `dotnet build backend/BibliaOnline.sln --no-restore`: sucesso.
- `npm run build` em `frontend`: sucesso, rota `/licencas` incluída.
- `npm run build` em `imports`: sucesso.
- `npm run validate` em `imports`: sucesso.
- Contagens do validador:
  - ONBV: 66 arquivos, 66 livros, 1189 capítulos, 31105 versículos.
  - WEB: 68 arquivos, 66 livros, 1189 capítulos, 31103 versículos.
  - BSB: 66 arquivos, 66 livros, 1189 capítulos, 30969 versículos.
- Importação end-to-end validada em PostgreSQL local via Docker em 2026-09-01.

Act:

- Corrigido bug do parser que confundia `\ide UTF-8` com `\id`.
- Importador ajustado para limpar versículos da versão antes da nova carga e desativar versões fora do catálogo oficial atual.
- Avançar para Fase 3 com ONBV, WEB e BSB carregadas em banco local.

## Fase 3 — Segurança

Status: concluída em 2026-08-31.

Plan:

- Proteger reindexação administrativa.
- Adicionar rate limiting.
- Melhorar comportamento de token expirado no frontend.

Do:

- JWT passou a emitir claim `Admin` para emails configurados em `Jwt:AdminEmails`.
- Policy `Admin` adicionada ao backend.
- `POST /api/v1/admin/search/reindex` passou a exigir autenticação/admin.
- Header `X-Admin-Key` permanece como segunda camada opcional quando `ADMIN_REINDEX_KEY` está configurada.
- Rate limiting aplicado a auth, search e admin.
- Interceptor frontend remove sessão expirada antes de enviar token e limpa sessão em 401.

Check:

- `dotnet build backend/BibliaOnline.sln --no-restore`: sucesso.
- `npm run build` em `frontend`: sucesso.

Act:

- Avançar para Fase 4 com testes automatizados de segurança ainda pendentes para a fase de testes.

## Fase 4 — Backend e APIs

Status: concluída em 2026-08-31.

Plan:

- Centralizar erro de API.
- Condicionar Swagger por ambiente/configuração.

Do:

- Middleware `ExceptionHandlingMiddleware` criado no backend ativo.
- Erros inesperados passam a retornar `application/problem+json`.
- Swagger fica habilitado em desenvolvimento ou quando `Swagger:Enabled=true`.

Check:

- `dotnet build backend/BibliaOnline.sln --no-restore`: sucesso.

Act:

- Manter melhoria de anotações OpenAPI detalhadas para rodada posterior, junto dos testes de API.

## Fase 5 — Busca

Status: concluída em 2026-08-31.

Plan:

- Diferenciar busca indisponível de busca sem resultados.
- Corrigir campos filtráveis.
- Reduzir memória na reindexação.

Do:

- `SearchResultDto` ganhou `IsAvailable` e `Message`.
- `VerseSearchService` sinaliza indisponibilidade do Meilisearch.
- Frontend mostra mensagem específica para busca indisponível.
- Meilisearch passou a declarar `chapterNumber` e `verseNumber` como filtráveis.
- `IndexingService` passou a consultar e enviar documentos em lotes.

Check:

- `dotnet build backend/BibliaOnline.sln --no-restore`: sucesso.
- `npm run build` em `frontend`: sucesso.

Act:

- Avançar para Fase 6 com testes automatizados ainda pendentes.

## Fase 6 — Leitura e Experiência

Status: concluída em 2026-08-31.

Plan:

- Diferenciar favoritos locais de favoritos sincronizados.
- Usar backend para favoritos/histórico quando houver sessão autenticada.
- Manter fallback local para visitante.

Do:

- Leitor novo passou a registrar histórico da conta automaticamente quando há sessão.
- Leitor novo passou a consultar, adicionar e remover favoritos da conta.
- Visitante continua usando favoritos e histórico locais no dispositivo.
- Página `/favoritos` escolhe favoritos da conta quando autenticado e locais quando visitante.
- Página `/perfil` foi ajustada para comunicar que é biblioteca local.
- Detecção de idioma do áudio corrigida para ONBV em português e WEB/BSB em inglês.

Check:

- `npm run build` em `frontend`: sucesso.

Act:

- Avançar para Fase 7 com a rota antiga de leitura ainda mantida como compatibilidade local.

## Fase 7 — Modularização

Status: concluída em 2026-08-31.

Plan:

- Reduzir duplicação sem refatoração ampla.
- Concentrar chamadas da biblioteca do usuário em um ponto compartilhado.

Do:

- Criado `frontend/src/lib/user-library-api.ts`.
- Leitor, favoritos e conta passaram a reutilizar as mesmas funções de favoritos/histórico.

Check:

- `npm run build` em `frontend`: sucesso.

Act:

- Avançar para Fase 8 mantendo refatorações maiores para quando houver testes cobrindo fluxos críticos.

## Fase 8 — Performance e Cache

Status: concluída em 2026-08-31.

Plan:

- Cachear apenas dados públicos e estáveis.
- Evitar cache em autenticação, conta e administração.

Do:

- `AddOutputCache` configurado com política `public-bible` de 30 minutos.
- Cache aplicado a idiomas, versões, livros e capítulos.

Check:

- `dotnet build backend/BibliaOnline.sln --no-restore`: sucesso.

Act:

- Avançar para Fase 9 com testes automatizados.

## Fase 9 — Testes Automatizados

Status: concluída em 2026-08-31.

Plan:

- Cobrir primeiro os pontos alterados de maior risco.
- Validar parser/importador sem depender de Docker.
- Validar emissão de papel administrativo no JWT.

Do:

- Criado teste do parser USFM para metadados `\ide`, continuação de versículo e limpeza de marcadores.
- Criado projeto `BibliaOnline.Infrastructure.Tests` e adicionado à solução.
- Criados testes para emissão do papel `Admin` somente a emails configurados.

Check:

- `npm test` em `imports`: sucesso, 3 testes aprovados.
- `dotnet test backend/BibliaOnline.sln`: sucesso, 2 testes aprovados.

Act:

- Avançar para Fase 10 com importação end-to-end já validada após Docker ficar disponível.

## Fase 10 — Produção e Operação

Status: concluída em 2026-08-31.

Plan:

- Adicionar verificações simples de saúde.
- Documentar checklist mínimo de produção.
- Consolidar validação final das fases executadas.

Do:

- Criado endpoint `/health` para saúde básica da API.
- Criado endpoint `/health/db` para validar conectividade com PostgreSQL.
- Criado `docs/PRODUCAO.md` com checklist de variáveis, migrações, importação, reindexação e pós-deploy.
- README passou a apontar para `docs/PDCA_STATUS.md` e `docs/PRODUCAO.md`.

Check:

- `dotnet build backend/BibliaOnline.sln --no-restore`: sucesso.
- `dotnet test backend/BibliaOnline.sln --no-restore`: sucesso, 2 testes aprovados.
- `npm test` em `imports`: sucesso, 3 testes aprovados.
- `npm run validate` em `imports`: sucesso para ONBV, WEB e BSB.
- `npm run build` em `frontend`: sucesso.

Act:

- Todas as fases do plano incremental PDCA foram executadas neste ambiente.
- Importação end-to-end validada em PostgreSQL local via Docker após o ambiente ficar disponível.
- Meilisearch reindexado com 93177 documentos ativos de ONBV, WEB e BSB.
