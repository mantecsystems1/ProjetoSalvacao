# Plano de Implementação

## Fase 0 — Proteção do estado atual

### P0-BASE-001 — Registrar baseline de build e comportamento

Prioridade: P0

Objetivo: garantir que qualquer reforma futura possa ser comparada contra o estado atual.

Problema resolvido: mudanças estruturais sem baseline dificultam identificar regressões.

Arquivos afetados:

- `docs/DIAGNOSTICO_PROJETO.md`
- `docs/PLANO_IMPLEMENTACAO.md`
- scripts de documentação, se criados futuramente

Dependências: nenhuma.

Risco: baixo.

Passos de implementação:

1. Registrar comandos atuais de build, lint e testes.
2. Registrar limitações encontradas.
3. Criar checklist de smoke test manual.

Critérios de aceite:

- comandos de validação documentados;
- limitações conhecidas registradas;
- smoke test manual definido.

Testes necessários:

- `dotnet build backend/BibliaOnline.sln --no-restore`
- `npm run build` em `frontend`
- `npm run build` em `imports`
- `npm run lint` em `frontend`

Rollback: reverter apenas documentação adicionada.

## Fase 1 — Fundação

### P0-001 — Corrigir fonte única do schema

Status: concluído em 2026-08-31.

Prioridade: P0

Objetivo: impedir que ambientes novos criem banco incompatível com a API.

Problema resolvido: `docker-compose.yml` monta `init.sql`, mas o schema desse arquivo diverge das migrations EF.

Arquivos afetados:

- `docker-compose.yml`
- `init.sql`
- `database/README.md`
- `README.md`
- `backend/src/BibliaOnline.Infrastructure/Persistence/Migrations/*`

Dependências: nenhuma.

Risco: médio.

Passos de implementação:

1. [x] Remover o mount de `init.sql` do serviço PostgreSQL no Compose ou substituir por script compatível.
2. [x] Declarar migrations EF como fonte única do schema.
3. [x] Validar configuração do Compose.
4. [x] Documentar que `init.sql` não deve ser usado para inicializar ambientes novos.

Critérios de aceite:

- banco limpo é criado por migrations EF;
- API inicia sem erro;
- documentação está coerente;
- nenhuma operação destrutiva é feita sem backup.

Testes necessários:

- `docker compose up` em volume novo;
- build da API;
- smoke test de `GET /api/v1/versions`.

Rollback: restaurar `docker-compose.yml` anterior e volume de banco de desenvolvimento, se necessário.

### P1-001 — Declarar backend ativo e tratar backend legado

Status: concluído documentalmente em 2026-08-31. A remoção/arquivamento físico de `backend/Biblia` deve ocorrer em mudança separada, se aprovada.

Prioridade: P1

Objetivo: remover ambiguidade operacional.

Problema resolvido: `backend/src` e `backend/Biblia` coexistem com responsabilidades semelhantes.

Arquivos afetados:

- `backend/BibliaOnline.sln`
- `backend/Biblia/`
- `README.md`
- `docs/ARQUITETURA_ALVO.md`

Dependências: P0-001 recomendado.

Risco: médio.

Passos de implementação:

1. [x] Confirmar que Dockerfiles e README usam `backend/src`.
2. [x] Documentar `backend/src` como backend oficial.
3. [x] Registrar `backend/Biblia` como implementação paralela/legada.
4. [x] Não mover/remover código legado no mesmo commit de mudanças funcionais.

Critérios de aceite:

- novo desenvolvedor sabe qual backend alterar;
- pipeline usa apenas o backend oficial;
- backend legado não é confundido com código ativo.

Testes necessários:

- build do backend oficial;
- revisão de referências em Dockerfiles e docs.

Rollback: reverter documentação ou movimentação do legado.

### P1-002 — Centralizar configuração por ambiente

Status: concluído parcialmente em 2026-08-31. A fundação foi aplicada; hardening adicional continuará nas fases de segurança e produção.

Prioridade: P1

Objetivo: evitar produção com valores de desenvolvimento.

Problema resolvido: há defaults sensíveis para JWT, banco e Meilisearch em arquivos de configuração.

Arquivos afetados:

- `backend/src/BibliaOnline.Api/appsettings.json`
- `backend/src/BibliaOnline.Api/appsettings.Development.json`
- `.env.example`
- `docker-compose.yml`
- `docker/swarm/stack.yml`

Dependências: nenhuma.

Risco: médio.

Passos de implementação:

1. [x] Separar Compose local como `Development`.
2. [x] Validar `JWT_SIGNING_KEY` e `MEILI_MASTER_KEY` contra valores de desenvolvimento em `Production`.
3. [x] Documentar variáveis obrigatórias e placeholders de desenvolvimento.
4. [x] Garantir que `.env.example` não contenha credenciais reais.

Verificação PDCA:

- `dotnet build backend/BibliaOnline.sln --no-restore`: sucesso.
- `docker compose config`: sucesso; `init.sql` não é mais montado.
- Startup sem launch profile em `Production` com secret padrão: falha explicitamente com `Jwt:SigningKey não pode usar valor padrão de desenvolvimento em produção.`

Critérios de aceite:

- produção falha de forma explícita sem secrets;
- desenvolvimento continua simples;
- `.env.example` contém placeholders, não credenciais reais.

Testes necessários:

- build backend;
- startup em ambiente Development;
- startup simulado em Production sem secrets deve falhar claramente.

Rollback: restaurar arquivos de configuração anteriores.

## Fase 2 — Domínio Bíblia e Conteúdo

### P0-002 — Corrigir importador bíblico contra o schema atual

Status: concluído em 2026-09-01. Parser, catálogo, validação sem banco e importação end-to-end em PostgreSQL local via Docker foram concluídos.

Prioridade: P0

Objetivo: permitir importação confiável de versões bíblicas completas.

Problema resolvido: logs antigos mostram falhas de coluna/FK e a importação completa não foi validada.

Arquivos afetados:

- `imports/importer.ts`
- `imports/parsers.ts`
- `imports/example-version.payload.json`
- `backend/src/BibliaOnline.Infrastructure/Persistence/Migrations/*`
- `database/README.md`

Dependências: P0-001.

Risco: alto.

Passos de implementação:

1. [x] Mapear exatamente o schema EF atual.
2. [x] Ajustar inserts/upserts para `languages`, `bible_versions`, `books`, `book_titles` e `verses`.
3. [x] Manter transação por versão.
4. [x] Criar validação sem banco para metadados, livros, capítulos e versículos.
5. [x] Validar importação end-to-end em PostgreSQL temporário.

Critérios de aceite:

- importador conclui pelo menos uma versão completa em banco limpo;
- rollback ocorre quando uma versão falha;
- contagens de livros/capítulos/versículos são registradas.

Testes necessários:

- `npm run build` em `imports`;
- teste de importação em banco temporário;
- smoke test de leitura após importação.

Rollback: restaurar importador anterior e descartar banco temporário.

### P1-003 — Modelar metadados de licença de versões bíblicas

Status: concluído em 2026-08-31.

Prioridade: P1

Objetivo: impedir uso de textos sem rastreabilidade jurídica.

Problema resolvido: o produto precisa de versões utilizáveis comercialmente sem depender de autorização incerta.

Arquivos afetados:

- entidades `BibleVersion` no backend ativo;
- configurações EF;
- migrations;
- DTOs de versão;
- importador;
- frontend de créditos/licenças.

Dependências: P0-001, P0-002.

Risco: alto.

Passos de implementação:

1. [x] Adicionar campos para licença/fonte/copyright em `BibleVersion`.
2. [x] Criar migration não destrutiva.
3. [x] Atualizar DTOs e endpoints de versões.
4. [x] Fazer importador exigir metadados mínimos.
5. [x] Atualizar UI para exibir créditos em `/licencas`.

Critérios de aceite:

- nenhuma versão é importada sem fonte e licença;
- endpoint de versões expõe metadados necessários;
- página de licenças mostra créditos por versão.

Testes necessários:

- testes de migration;
- testes do importador rejeitando metadados ausentes;
- teste de API de versões.

Rollback: migration reversível e restauração dos DTOs anteriores.

### P2-001 — Implementar versões iniciais abertas

Status: concluído em 2026-09-01. Arquivos USFM baixados/organizados, carga em PostgreSQL local validada, versões antigas desativadas e Meilisearch reindexado apenas com versões ativas.

Prioridade: P2

Objetivo: disponibilizar conteúdo completo em português e inglês com licença adequada.

Problema resolvido: o seed mínimo não entrega o objetivo real do produto.

Arquivos afetados:

- `imports/`
- `backend/src/BibliaOnline.Infrastructure/Persistence/Seed`
- `frontend/src/app`
- `frontend/src/components/site-header.tsx`
- documentação de licenças

Dependências: P0-002, P1-003.

Risco: médio.

Passos de implementação:

1. [x] Baixar e organizar `ONBV` como versão principal em português.
2. [x] Baixar e organizar `WEB` como versão principal em inglês.
3. [x] Catalogar `BSB` como segunda opção em inglês usando arquivos já presentes.
4. [ ] Avaliar `BLT` como Novo Testamento complementar em uma rodada futura.
5. [ ] Avaliar `OTB-PT` apenas após confirmar formato confiável em uma rodada futura.
6. [x] Registrar créditos e links oficiais no catálogo/importador e página `/licencas`.

Critérios de aceite:

- `ONBV`, `WEB` e `BSB` aparecem no seletor de versões;
- livros e capítulos abrem corretamente;
- busca encontra versículos dessas versões após reindexação;
- créditos aparecem em página pública.

Testes necessários:

- teste de importação;
- smoke test de leitura;
- smoke test de busca;
- verificação manual dos créditos.

Rollback: remover versões importadas em ambiente de teste por script controlado; em produção, usar migration/script com backup prévio.

### P2-002 — Criar modelo tipado de referência bíblica

Prioridade: P2

Objetivo: reduzir uso de strings soltas para referências.

Problema resolvido: parsing e formatação de referências podem se espalhar entre busca, leitura e compartilhamento.

Arquivos afetados:

- `backend/src/BibliaOnline.Domain`
- `backend/src/BibliaOnline.Application`
- `frontend/src/modules/bible` quando criado

Dependências: P1-001.

Risco: médio.

Passos de implementação:

1. Criar `BibleReference` e `VerseRange`.
2. Centralizar validação e formatação.
3. Cobrir parsing de entradas como `João 3:16`.
4. Integrar gradualmente na busca.

Critérios de aceite:

- referências são parseadas por um serviço único;
- busca e links usam o mesmo formato canônico;
- casos inválidos são rejeitados com erro claro.

Testes necessários:

- testes unitários de parser/formatter.

Rollback: manter compatibilidade com strings atuais até a adoção completa.

## Fase 3 — Segurança

### P1-004 — Proteger endpoint de reindexação

Prioridade: P1

Objetivo: impedir uso não autorizado de operação administrativa.

Problema resolvido: `POST /api/v1/admin/search/reindex` aceita `[AllowAnonymous]` com header secreto.

Arquivos afetados:

- `AdminIndexingController.cs`
- `Program.cs`
- JWT/options de autorização
- testes de API

Dependências: P1-001.

Risco: alto.

Passos de implementação:

1. Criar policy admin.
2. Exigir `[Authorize]`.
3. Remover ou rebaixar header secreto para segunda camada.
4. Registrar logs estruturados da operação.

Critérios de aceite:

- não autenticado recebe 401;
- autenticado sem permissão recebe 403;
- admin autorizado consegue reindexar.

Testes necessários:

- testes de API para 401, 403 e sucesso.

Rollback: restaurar controller anterior apenas em ambiente não produtivo.

### P1-005 — Adicionar rate limiting

Prioridade: P1

Objetivo: reduzir brute force e abuso de recursos.

Problema resolvido: endpoints de login, registro, busca e admin não possuem limites.

Arquivos afetados:

- `Program.cs`
- controllers de auth/search/admin
- configuração por ambiente

Dependências: P1-002.

Risco: médio.

Passos de implementação:

1. Configurar rate limiter do ASP.NET Core.
2. Aplicar política restritiva em auth/admin.
3. Aplicar política moderada em busca.
4. Documentar limites.

Critérios de aceite:

- excesso retorna 429;
- uso normal não é afetado;
- limites são configuráveis.

Testes necessários:

- testes de API para limite excedido.

Rollback: desabilitar políticas por configuração.

### P2-003 — Endurecer sessão JWT

Prioridade: P2

Objetivo: reduzir impacto de roubo de token.

Problema resolvido: token é persistido localmente e duração padrão é longa.

Arquivos afetados:

- `auth-store.ts`
- `api-client.ts`
- configurações JWT
- auth backend, se houver refresh token

Dependências: P1-002.

Risco: médio.

Passos de implementação:

1. Reduzir duração padrão do access token.
2. Tratar expiração com logout controlado.
3. Avaliar cookie HttpOnly/SameSite ou refresh token seguro.
4. Não registrar tokens em logs.

Critérios de aceite:

- token expirado não deixa UI inconsistente;
- sessão usa configurações por ambiente;
- riscos estão documentados.

Testes necessários:

- teste de interceptor;
- teste manual de token expirado.

Rollback: restaurar duração anterior por configuração temporária.

## Fase 4 — Backend e APIs

### P2-004 — Centralizar tratamento de erros

Prioridade: P2

Objetivo: padronizar respostas da API.

Problema resolvido: controllers tratam erros pontualmente e não há estratégia global no backend ativo.

Arquivos afetados:

- `Program.cs`
- novo middleware de erros;
- controllers;
- DTOs de erro.

Dependências: P1-001.

Risco: médio.

Passos de implementação:

1. Criar middleware com `ProblemDetails`.
2. Mapear validação, domínio, not found, forbidden e erro inesperado.
3. Remover `try/catch` redundante quando seguro.
4. Documentar formato.

Critérios de aceite:

- erro inesperado não expõe stack trace;
- respostas de erro são previsíveis;
- frontend consegue mostrar mensagens amigáveis.

Testes necessários:

- testes de API para validação, conflito, 404, 500 controlado.

Rollback: remover middleware e restaurar handlers locais.

### P2-005 — Completar documentação OpenAPI

Prioridade: P2

Objetivo: tornar contratos claros para integração e manutenção.

Problema resolvido: Swagger existe, mas é básico e sempre habilitado.

Arquivos afetados:

- `Program.cs`
- controllers;
- DTOs.

Dependências: P2-004.

Risco: baixo.

Passos de implementação:

1. Adicionar metadados de respostas.
2. Documentar autenticação.
3. Condicionar Swagger por ambiente/configuração.

Critérios de aceite:

- Swagger mostra status e payloads principais;
- produção não expõe Swagger sem configuração explícita.

Testes necessários:

- build;
- validação manual do Swagger em desenvolvimento.

Rollback: restaurar configuração anterior.

## Fase 5 — Busca

### P2-006 — Melhorar degradação da busca

Prioridade: P2

Objetivo: diferenciar ausência de resultados de falha do mecanismo de busca.

Problema resolvido: falha do Meilisearch retorna lista vazia.

Arquivos afetados:

- `VerseSearchService.cs`
- `SearchDtos.cs`
- `SearchController.cs`
- `frontend/src/app/buscar/page.tsx`

Dependências: P2-004.

Risco: médio.

Passos de implementação:

1. Ajustar DTO para indicar indisponibilidade ou erro controlado.
2. Alterar serviço para sinalizar falha de infraestrutura.
3. Atualizar frontend para mostrar mensagem específica.
4. Registrar log estruturado.

Critérios de aceite:

- busca sem resultados é diferente de busca indisponível;
- usuário recebe mensagem clara;
- logs indicam causa técnica.

Testes necessários:

- teste unitário do serviço;
- teste de API com Meilisearch indisponível;
- teste manual no frontend.

Rollback: retornar ao DTO anterior mantendo compatibilidade temporária.

### P2-007 — Reindexar em lotes seguros

Prioridade: P2

Objetivo: tornar reindexação mais confiável para múltiplas versões completas.

Problema resolvido: reindexação carrega todos os versículos em memória.

Arquivos afetados:

- `IndexingService.cs`
- DTO/documento Meilisearch
- testes de integração

Dependências: P1-004, P2-001.

Risco: médio.

Passos de implementação:

1. Ler versículos por páginas.
2. Indexar por lote.
3. Evitar apagar índice inteiro antes de ter lote validado, se possível.
4. Registrar progresso.

Critérios de aceite:

- reindexação funciona com versões completas;
- memória permanece controlada;
- falha parcial é observável.

Testes necessários:

- teste com volume representativo;
- smoke test de busca após reindexação.

Rollback: restaurar implementação anterior em ambiente de desenvolvimento.

## Fase 6 — Leitura e UX

### P2-008 — Unificar favoritos e histórico

Prioridade: P2

Objetivo: tornar previsível onde os dados do usuário são salvos.

Problema resolvido: existem favoritos/histórico no backend e também locais via Zustand.

Arquivos afetados:

- `frontend/src/stores/bible-store.ts`
- `frontend/src/app/conta/page.tsx`
- `frontend/src/app/favoritos/page.tsx`
- `frontend/src/app/perfil/page.tsx`
- `frontend/src/components/chapter-reader.tsx`
- `frontend/src/app/read/[versionCode]/[bookSlug]/[chapter]/reader-verse-list.tsx`

Dependências: P2-003.

Risco: médio.

Passos de implementação:

1. Definir se favoritos são conta-first com fallback local.
2. Usar API quando autenticado.
3. Manter localStorage apenas como offline/fallback claramente rotulado.
4. Tratar conflitos e duplicatas.

Critérios de aceite:

- favorito salvo aparece nas telas esperadas;
- usuário entende diferença entre local e conta;
- histórico é consistente.

Testes necessários:

- teste E2E de favoritar;
- teste E2E de histórico;
- teste manual offline.

Rollback: manter store antiga atrás de feature flag temporária.

### P2-009 — Melhorar experiência principal de leitura

Prioridade: P2

Objetivo: fazer o texto bíblico ser o centro da interface, especialmente no mobile.

Problema resolvido: páginas de leitura têm elementos visuais competindo com o conteúdo.

Arquivos afetados:

- `frontend/src/app/[book]/[chapter]/page.tsx`
- `frontend/src/app/read/[versionCode]/[bookSlug]/[chapter]/page.tsx`
- `frontend/src/components/chapter-reader.tsx`
- CSS global/componentes de leitura.

Dependências: P2-008 recomendado.

Risco: médio.

Passos de implementação:

1. Revisar largura de coluna, line-height, contraste e spacing.
2. Adicionar preferência de tamanho de fonte se aprovada.
3. Melhorar botões de próximo/anterior para toque.
4. Validar em mobile.

Critérios de aceite:

- leitura confortável em celular;
- navegação por toque é clara;
- texto não compete com cards auxiliares.

Testes necessários:

- verificação visual mobile/desktop;
- teste de navegação por teclado;
- Lighthouse ou checagem básica de acessibilidade.

Rollback: restaurar componentes anteriores.

## Fase 7 — Frontend modular

### P3-001 — Reorganizar frontend por módulos

Prioridade: P3

Objetivo: facilitar manutenção e evolução.

Problema resolvido: componentes, stores e lógica de domínio estão distribuídos por tipo técnico.

Arquivos afetados:

- `frontend/src/app`
- `frontend/src/components`
- `frontend/src/lib`
- `frontend/src/stores`
- novos `frontend/src/modules/*`

Dependências: P1-004 testes ou smoke tests mínimos.

Risco: médio.

Passos de implementação:

1. Criar módulos apenas quando houver ganho claro.
2. Migrar primeiro `search`.
3. Migrar depois `reading`.
4. Migrar depois `user-library`.
5. Evitar redesign junto com movimentação.

Critérios de aceite:

- imports continuam claros;
- rotas públicas não mudam;
- build e lint passam.

Testes necessários:

- build frontend;
- lint;
- smoke test de rotas.

Rollback: reverter módulo migrado isoladamente.

### P3-002 — Corrigir ruído do lint

Prioridade: P3

Objetivo: tornar lint confiável.

Problema resolvido: arquivos gerados PWA geram 129 warnings.

Arquivos afetados:

- `frontend/eslint.config.mjs`
- `.gitignore`

Dependências: nenhuma.

Risco: baixo.

Passos de implementação:

1. Ignorar `public/sw.js`, `public/workbox-*.js` e `public/fallback-*.js`.
2. Rodar lint.
3. Confirmar que warnings reais continuam aparecendo.

Critérios de aceite:

- lint passa sem warnings gerados;
- código fonte continua analisado.

Testes necessários:

- `npm run lint`.

Rollback: restaurar config anterior.

## Fase 8 — Performance e cache

### P3-003 — Definir cache para conteúdo bíblico público

Prioridade: P3

Objetivo: reduzir latência e carga em banco/API.

Problema resolvido: versões, livros e capítulos são altamente cacheáveis, mas a política ainda não está clara.

Arquivos afetados:

- controllers de leitura;
- frontend `server-api.ts`;
- configuração de proxy/CDN se existir.

Dependências: P2-001.

Risco: baixo.

Passos de implementação:

1. Definir headers para versões/livros/capítulos.
2. Preservar privacidade em endpoints `/me`.
3. Documentar invalidação após importação/reindexação.

Critérios de aceite:

- conteúdo público tem cache claro;
- dados privados não são cacheados indevidamente;
- atualização de versões tem estratégia de invalidação.

Testes necessários:

- teste de headers;
- smoke test de leitura.

Rollback: remover headers de cache.

## Fase 9 — Testes

### P1-006 — Criar suíte mínima de testes

Prioridade: P1

Objetivo: reduzir regressões antes de refatorações maiores.

Problema resolvido: não há testes próprios.

Arquivos afetados:

- `backend/tests/*`
- configuração da solução;
- possível setup frontend E2E.

Dependências: P1-001.

Risco: médio.

Passos de implementação:

1. Criar testes unitários backend.
2. Criar testes de API.
3. Criar testes do importador.
4. Criar smoke test frontend.

Critérios de aceite:

- testes rodam localmente;
- auth, favoritos, histórico, importação e leitura têm cobertura mínima.

Testes necessários:

- os próprios testes criados;
- build completo.

Rollback: remover projetos de teste adicionados.

## Fase 10 — Produção

### P1-007 — Definir backup, restore e health checks

Prioridade: P1

Objetivo: preparar operação segura.

Problema resolvido: produção não tem recuperação e readiness suficientemente documentados.

Arquivos afetados:

- `docker-compose.yml`
- `docker/swarm/stack.yml`
- `docs/deploy-swarm.md`
- novo `docs/SEGURANCA.md`, se criado

Dependências: P0-001.

Risco: alto.

Passos de implementação:

1. Definir backup PostgreSQL.
2. Definir restore testado.
3. Definir reconstrução ou backup do Meilisearch.
4. Adicionar healthchecks.
5. Garantir rede privada para banco/busca em produção.

Critérios de aceite:

- backup e restore testados;
- health/readiness disponíveis;
- produção não expõe banco e Meilisearch publicamente.

Testes necessários:

- restore em ambiente local/staging;
- teste de health endpoints;
- revisão de portas.

Rollback: restaurar stack anterior, mantendo backups intactos.

### P2-010 — Completar documentação operacional

Prioridade: P2

Objetivo: permitir que outro desenvolvedor opere o projeto com segurança.

Problema resolvido: documentação atual é inicial e fragmentada.

Arquivos afetados:

- `README.md`
- `docs/DIAGNOSTICO_PROJETO.md`
- `docs/ARQUITETURA_ALVO.md`
- `docs/PLANO_IMPLEMENTACAO.md`
- `docs/SEGURANCA.md`
- `docs/DECISOES_ARQUITETURAIS.md`

Dependências: fases anteriores conforme conteúdo.

Risco: baixo.

Passos de implementação:

1. Atualizar README com setup, build, testes, importação e deploy.
2. Criar documentação de segurança.
3. Criar ADRs para decisões importantes.
4. Documentar licenças bíblicas.

Critérios de aceite:

- novo desenvolvedor consegue subir o projeto;
- operações críticas estão documentadas;
- decisões estruturais têm justificativa.

Testes necessários:

- seguir README em ambiente limpo.

Rollback: reverter documentação adicionada.

## Ordem recomendada

1. P0-BASE-001
2. P0-001
3. P1-001
4. P0-002
5. P1-003
6. P2-001
7. P1-004
8. P1-005
9. P1-002
10. P1-006
11. P1-007
12. P2-003
13. P2-004
14. P2-006
15. P2-008
16. P2-009
17. P3-001
18. P3-002
19. P3-003
20. P2-010

## Checklist final de produção

- [ ] P0 = 0.
- [ ] P1 = 0.
- [ ] Build backend passa.
- [ ] Build frontend passa.
- [ ] Lint passa sem ruído de arquivos gerados.
- [ ] Testes críticos passam.
- [ ] Banco nasce via migrations EF.
- [ ] Importador roda em banco limpo.
- [ ] Versões `ONBV`, `WEB` e `BSB` importadas e creditadas.
- [ ] Reindexação protegida por admin.
- [ ] Rate limiting ativo.
- [ ] Secrets obrigatórios em produção.
- [ ] Swagger condicionado.
- [ ] Backup e restore testados.
- [ ] Health/readiness ativos.
- [ ] Fluxos de leitura, busca, login e favoritos validados.

## Status

STATUS: PRONTO PARA INICIAR IMPLEMENTAÇÃO INCREMENTAL
