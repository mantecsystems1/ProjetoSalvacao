# Plano de Implementação

## 1. Resumo Executivo

O sistema é uma plataforma de leitura bíblica online com frontend Next.js, API ASP.NET Core, PostgreSQL, Meilisearch, PWA, autenticação por JWT, favoritos, histórico de leitura e importador TypeScript para textos bíblicos em USFM/XML/JSON.

Estado geral atual: o frontend e o backend ativo compilam, a arquitetura principal está desenhada e existem fluxos básicos de leitura, busca, login, conta, favoritos e histórico. Porém, o projeto ainda tem lacunas importantes para produção: schema SQL manual incompatível com EF Core, importação completa não comprovada, endpoint administrativo sensível com proteção frágil, ausência de testes próprios, dependência de secrets/defaults de desenvolvimento, busca dependente de Meilisearch sem fallback funcional e duplicação de backends.

Principais problemas encontrados:

- `docker-compose.yml` monta `../init.sql`, cujo schema diverge das migrations EF usadas por `backend/src`.
- `POST /api/v1/admin/search/reindex` usa `[AllowAnonymous]` e apenas um header secreto.
- Não há projetos de teste próprios no backend, frontend ou importador.
- Favoritos e histórico existem em dois modelos de UX: local/offline e conta autenticada.
- O importador registra falhas antigas em `imports/output/import.log` e depende de nomes de colunas sensíveis ao schema.
- Arquivos `.env` existem localmente com variáveis sensíveis; `.gitignore` protege `.env`, mas os valores não devem ser versionados.
- Há dois backends C# (`backend/src` e `backend/Biblia`) com domínios, migrations e APIs semelhantes.

Nível estimado de maturidade:

- MVP inicial

---

## 2. Objetivo do Projeto

O software resolve o problema de leitura, navegação e busca de textos bíblicos em múltiplas versões e idiomas. O usuário-alvo é uma pessoa que deseja ler capítulos, pesquisar versículos, ouvir o texto por síntese de voz do navegador, salvar favoritos e retomar leituras por histórico.

Fluxos principais:

- selecionar uma versão bíblica;
- listar livros da versão;
- abrir capítulos por livro;
- buscar versículos por termo ou referência;
- criar conta e autenticar;
- salvar favoritos e histórico;
- usar recursos locais/offline de PWA.

---

## 3. Stack Tecnológica

### Frontend

- Next.js 15 App Router.
- React 19.
- TypeScript.
- TailwindCSS v4.
- Shadcn/Base UI.
- Zustand com persistência local.
- TanStack Query.
- Axios.
- PWA opcional com `@ducanh2912/next-pwa`.

### Backend

- .NET 8.
- ASP.NET Core Web API.
- Clean Architecture no backend ativo em `backend/src`.
- Entity Framework Core.
- Npgsql/PostgreSQL.
- JWT Bearer.
- FluentValidation.
- BCrypt.
- Swagger/OpenAPI básico.

### Banco de Dados

- PostgreSQL 16.
- Schema principal gerenciado por EF Core migrations em `backend/src/BibliaOnline.Infrastructure/Persistence/Migrations`.
- Seed mínimo em `SampleBibleSeed`.
- Existe `init.sql` manual incompatível com o schema EF atual.

### Infraestrutura

- Docker Compose para desenvolvimento.
- Dockerfiles para API e web.
- Exemplo de Docker Swarm + Traefik em `docker/swarm/stack.yml`.
- Volumes persistentes para PostgreSQL e Meilisearch.

### Serviços externos

- Meilisearch para busca de versículos.
- Registry npm para auditoria/dependências.
- Nenhuma integração paga obrigatória encontrada.

### Fontes bíblicas candidatas

Fontes evangélicas/protestantes ou compatíveis com esse contexto, priorizadas por viabilidade jurídica e técnica:

| Código sugerido | Versão | Idioma | Cobertura | Licença/uso | Fonte |
|---|---|---|---|---|---|
| `ONBV` | Biblica Open Nova Bíblia Viva 2007 | Português Brasil | Bíblia completa | CC BY-SA 4.0; permite uso comercial com atribuição e mesmas condições para derivados | https://ebible.org/details.php?id=poronbv |
| `BLT` | Biblia Livre Para Todos | Português Brasil | Novo Testamento | CC BY-SA 4.0; permite redistribuição/adaptação com atribuição e share-alike | https://ebible.org/find/details.php?id=porblt |
| `OTB-PT` | Open Translation Bible pt-BR | Português Brasil | Bíblia completa em PDF | CC BY-SA 4.0 ajustada; termos indicam uso comercial permitido | https://www.openbible.uk/pt-BR/ |
| `WEB` | World English Bible | Inglês | Bíblia completa | Domínio público; observar uso correto da marca `World English Bible` | https://ebible.org/ |
| `BSB` | Berean Standard Bible | Inglês | Bíblia completa | Domínio público desde 2023-04-30; atribuição apreciada | https://berean.bible/terms.htm |
| `KJV` | King James Version | Inglês | Bíblia completa | Domínio público em muitos países; atenção a particularidades no Reino Unido | https://ebible.org/ |

Evitar sem autorização formal por escrito: NVI, NAA, ARA, ARC 2009, NTLH, ACF moderna, Bíblia de Jerusalém, Ave Maria e textos copiados de sites que apenas permitem leitura online.

---

## 4. Arquitetura Atual

Diretórios principais:

- `frontend/`: aplicação Next.js, rotas, componentes, stores, PWA e configuração.
- `backend/src/`: backend ativo usado por `backend/BibliaOnline.sln` e pelos Dockerfiles.
- `backend/Biblia/`: segundo backend semelhante, aparentemente legado ou alternativa anterior.
- `imports/`: importador TypeScript e arquivos bíblicos brutos em USFM.
- `database/`: notas de migração EF.
- `docker/`: Dockerfiles e stack Swarm.
- `docs/`: documentação de arquitetura e deploy.
- `scripts/`: scripts de subida local.

Arquitetura backend ativa:

- `BibliaOnline.Domain`: entidades.
- `BibliaOnline.Application`: DTOs, validações e contratos.
- `BibliaOnline.Infrastructure`: EF Core, serviços de domínio, JWT, Meilisearch e seed.
- `BibliaOnline.Api`: controllers, CORS, Swagger, autenticação e current user.

Endpoints existentes no backend ativo:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/languages`
- `GET /api/v1/versions`
- `GET /api/v1/versions/by-code/{code}`
- `GET /api/v1/versions/{versionId}/books`
- `GET /api/v1/versions/{versionId}/books/{bookSlug}/chapters/{chapter}`
- `GET /api/v1/search`
- `GET /api/v1/me/favorites`
- `POST /api/v1/me/favorites`
- `DELETE /api/v1/me/favorites/{favoriteId}`
- `GET /api/v1/me/reading-history`
- `POST /api/v1/me/reading-history`
- `POST /api/v1/admin/search/reindex`

---

## 5. Funcionalidades Existentes

### Concluídas

- Build do backend ativo em `backend/BibliaOnline.sln`.
- Build de produção do frontend.
- Build TypeScript do importador.
- Login e registro com JWT, BCrypt e validações básicas.
- Listagem de idiomas, versões, livros e capítulos.
- Busca via Meilisearch com paginação simples.
- Conta autenticada com favoritos e histórico vindos da API.
- Leitura por rotas SEO-friendly e por rota direta `/read/{versionCode}/{bookSlug}/{chapter}`.
- Tema, versão padrão, favoritos e histórico locais via Zustand persist.
- Docker Compose e Dockerfiles.
- Exemplo Swarm + Traefik.

### Parciais

- Importação de Bíblias completas: código compila, mas logs mostram falhas antigas e não há validação end-to-end recente.
- PWA/offline: existe configuração e arquivos gerados, mas lint analisa artefatos gerados e não há teste de comportamento offline.
- Favoritos/histórico: existem no backend e no localStorage, mas a UX é inconsistente entre páginas.
- Busca: funciona apenas quando Meilisearch está disponível e indexado; em falha retorna lista vazia.
- Produção Swarm: exemplo existe, mas faltam healthchecks, limites de recursos, backup/restore e validação final de Traefik.

### Quebradas

- Inicialização com Compose pode criar um banco incompatível, porque `docker-compose.yml` monta `./init.sql`, enquanto a API usa migrations EF com outro schema.
- O importador já registrou erros de coluna inexistente, `Id` nulo e FK em `imports/output/import.log`.
- Auditoria npm não pôde ser executada por falha local de certificado contra o registry.

### Ausentes

- Testes automatizados próprios.
- Rate limiting para login, registro, busca e reindexação.
- Política robusta de administração/autorização para reindexação.
- Refresh token, revogação ou expiração curta para sessão.
- Tratamento global padronizado de erros no backend ativo.
- Observabilidade mínima de produção.
- Processo documentado e testado de backup/restore.
- Smoke tests de API/frontend.
- Documentação OpenAPI com contratos detalhados e status HTTP por endpoint.
- Política clara de licenciamento/copyright dos textos importados.
- Pipeline de importação para versões abertas em português e inglês com metadados de licença, atribuição e auditoria.

---

## 6. Diagnóstico Técnico

### Arquitetura

O backend ativo segue uma divisão saudável em Domain, Application, Infrastructure e Api. O maior problema arquitetural é a duplicação com `backend/Biblia`, que aumenta risco de manutenção, migrations divergentes e confusão sobre qual API é oficial.

### Backend

Pontos positivos:

- JWT valida issuer, audience, lifetime e signing key.
- Senhas são armazenadas com BCrypt.
- EF Core usa queries parametrizadas.
- Endpoints de `/me/*` filtram por `UserId` do token.

Pontos frágeis:

- Sem rate limiting.
- Sem middleware global de erro no backend ativo.
- Swagger fica habilitado sempre.
- Reindexação administrativa não exige usuário/role.
- Token JWT dura 10080 minutos por padrão.

### Frontend

Pontos positivos:

- Rotas de leitura e SEO bem estruturadas.
- Build de produção passa.
- Há tratamento visual básico de erro em busca/login/conta.

Pontos frágeis:

- JWT fica em persistência local do navegador.
- Há duplicidade entre favoritos/histórico locais e favoritos/histórico da API.
- Algumas páginas usam textos de desenvolvimento.
- O lint analisa arquivos gerados em `public`.

### APIs

As APIs são simples e coerentes para leitura. Falta documentação mais rica, padronização de erros e validação explícita de limites em todos os endpoints. O endpoint de busca recebe `q`, `versionId`, `page` e `pageSize`; clamp existe no serviço, mas a API não documenta limites.

### Banco

O schema EF atual é simples e adequado para MVP, com índices únicos para idioma, versão, livro, versículo, favoritos e histórico. O maior risco é operacional: `init.sql` cria tabelas diferentes (`canonical_order`, `chapters`, `name`, snake_case) enquanto EF espera `CanonicalNumber`, ausência de `chapters` e colunas PascalCase por padrão.

### Infraestrutura

Compose expõe PostgreSQL e Meilisearch na máquina host, aceitável para desenvolvimento, mas perigoso se reutilizado em ambiente público. Swarm usa rede interna para banco/busca, mas não define healthchecks, limites de recursos, rotação de secrets, backup ou readiness para API/web.

### Dependências

As versões são modernas. Não foi possível confirmar vulnerabilidades via `npm audit` por falha de certificado local. Não foram encontradas dependências pagas ou abandonadas óbvias durante a leitura.

### Código

Há boa organização geral, mas existem sinais de evolução rápida:

- dois backends;
- duas rotas de leitura;
- dois modelos de favoritos/histórico;
- scripts/importador desalinhados de execução real;
- artefatos PWA gerados entrando no lint.

---

## 7. Segurança

| Prioridade | Problema | Local | Risco | Solução proposta |
|---|---|---|---|---|
| Alta | Endpoint administrativo anônimo protegido apenas por header secreto | `backend/src/BibliaOnline.Api/Controllers/V1/AdminIndexingController.cs` | Vazamento ou brute force do header permite reindexar, consumir recursos e apagar/recriar índice de busca | Exigir autenticação, role/policy admin, rate limiting e segredo em storage seguro; manter idempotência e logs |
| Alta | Secrets/defaults de desenvolvimento em configuração base e Compose | `backend/src/BibliaOnline.Api/appsettings.json`, `docker-compose.yml`, `.env.example` | Uso acidental em produção com senha/JWT/Meili previsíveis | Remover defaults sensíveis de produção, falhar se variáveis críticas não existirem e documentar geração segura |
| Alta | JWT persistido em localStorage | `frontend/src/stores/auth-store.ts` | XSS no frontend pode exfiltrar token; token padrão tem vida longa | Avaliar cookie HttpOnly/SameSite ou reduzir vida do access token, adicionar refresh token seguro e proteção XSS |
| Média | Ausência de rate limiting | `backend/src/BibliaOnline.Api/Program.cs`, controllers de auth/search/admin | Brute force de login, abuso de busca e reindexação | Adicionar `AddRateLimiter` com políticas por endpoint/IP/usuário |
| Média | Swagger habilitado sempre | `backend/src/BibliaOnline.Api/Program.cs` | Exposição desnecessária de superfície e contratos em produção | Habilitar Swagger por ambiente/configuração |
| Média | Meilisearch e PostgreSQL expostos no Compose | `docker-compose.yml` | Uso indevido se Compose for publicado fora de dev | Documentar Compose como dev-only e criar compose/prod sem portas públicas para banco/busca |
| Média | Falta de headers de segurança explícitos | `backend/src/BibliaOnline.Api/Program.cs`, `frontend/next.config.ts` | Clickjacking, MIME sniffing e políticas fracas | Configurar headers no proxy/Next/API conforme ambiente |
| Baixa | Erros de Meilisearch são ocultados como resultados vazios | `VerseSearchService.cs` | Dificulta detecção de incidente e degrada UX | Retornar status/erro controlado ou flag de degradação, com log estruturado |

---

## 8. Problemas Encontrados

| ID | Prioridade | Área | Problema | Impacto | Solução |
|---|---|---|---|---|---|
| P0-001 | P0 | Banco/Infra | `docker-compose.yml` monta `./init.sql` com schema incompatível com as migrations EF | Primeira subida pode criar tabelas/colunas erradas e impedir API/importador de funcionar corretamente | Remover `init.sql` do Compose ou substituí-lo por script compatível com EF; deixar migrations como fonte única do schema |
| P0-002 | P0 | Importação/Dados | Importador não tem execução end-to-end comprovada e logs registram falhas de schema/FK | Produto fica sem textos completos confiáveis; busca/leitura dependem de seed mínimo | Corrigir importador contra schema EF atual e validar importação transacional em banco limpo |
| P1-001 | P1 | Segurança/API | Reindexação administrativa usa `[AllowAnonymous]` e header | Operação sensível pode ser acionada por segredo vazado ou ataque automatizado | Implementar autenticação e autorização admin, manter header apenas como segunda camada se necessário |
| P1-002 | P1 | Segurança/API | Ausência de rate limiting em auth, search e admin | Brute force e abuso de recursos | Adicionar políticas de rate limit e testes |
| P1-003 | P1 | Segurança/Config | Defaults sensíveis de desenvolvimento em `appsettings.json` e `docker-compose.yml` | Risco de produção com segredo previsível | Exigir secrets por variável em produção e documentar rotação |
| P1-004 | P1 | Qualidade | Não há testes automatizados próprios | Regressões em auth, dados e leitura não são detectadas | Criar suíte mínima de testes backend e frontend |
| P1-005 | P1 | Arquitetura | Dois backends C# coexistem com domínios e migrations semelhantes | Alto risco de manutenção e uso do backend errado | Declarar `backend/src` como ativo, arquivar/remover ou documentar `backend/Biblia` como legado |
| P1-006 | P1 | Infra | Produção não possui plano validado de backup/restore | Risco de perda permanente de usuários/favoritos/textos importados | Definir e testar backup/restore de PostgreSQL e Meilisearch |
| P2-001 | P2 | Frontend/UX | Favoritos e histórico locais não sincronizam de forma clara com a conta | Usuário pode perder dados ou ver telas divergentes | Unificar fluxo local/autenticado e estratégia offline |
| P2-002 | P2 | Segurança/Auth | Access token com duração padrão longa e persistência local | Maior janela de abuso após roubo de token | Reduzir expiração e planejar refresh token seguro |
| P2-003 | P2 | Backend/API | Sem tratamento global padronizado de exceções no backend ativo | Respostas inconsistentes e risco de exposição futura | Adicionar middleware de erro com ProblemDetails |
| P2-004 | P2 | Busca | Falha de Meilisearch retorna zero resultados indistinguível de busca sem achados | UX enganosa e baixa observabilidade | Retornar erro controlado ou flag de busca indisponível |
| P2-005 | P2 | Frontend/Qualidade | Lint analisa arquivos PWA gerados em `public` | 129 warnings reduzem confiança no lint | Ajustar ignore do ESLint para artefatos gerados |
| P2-006 | P2 | Banco | Seed mínimo não representa objetivo do produto | Produto parece funcional, mas tem apenas amostras | Criar carga completa licenciada e documentada |
| P2-007 | P2 | API | Swagger/OpenAPI pouco detalhado e sempre exposto | Dificulta integração e aumenta exposição em produção | Enriquecer contratos e condicionar Swagger |
| P2-008 | P2 | Infra | Falta healthcheck para API/web/Meilisearch no Swarm | Deploy pode rotear tráfego para instâncias não prontas | Adicionar healthchecks e readiness |
| P2-009 | P2 | Conteúdo/Licença | Versões bíblicas abertas candidatas ainda não foram modeladas nem importadas | Produto fica sem conteúdo completo em português/inglês e pode correr risco jurídico se usar versão protegida | Implementar catálogo inicial com ONBV/WEB/BSB e metadados de licença; avaliar BLT/OTB-PT/KJV como complementares |
| P3-001 | P3 | Frontend | Página inicial mantém aviso de desenvolvimento | Sinal de baixa maturidade comercial | Remover ou condicionar aviso por ambiente |
| P3-002 | P3 | UX/Acessibilidade | Alguns controles usam texto e cartões muito promocionais para app utilitário | Leitura e navegação podem ficar menos diretas | Revisar interface para leitura focada e acessível |
| P3-003 | P3 | Observabilidade | Logs e métricas são mínimos | Diagnóstico de falhas em produção será difícil | Adicionar logs estruturados, health endpoint e métricas básicas |
| P3-004 | P3 | Dependências | `npm audit` não validado por certificado local | Risco de vulnerabilidade desconhecido | Corrigir cadeia de certificados e rodar auditoria |
| P4-001 | P4 | Produto | Multi-tenant, planos e cobrança não existem | Relevante apenas se virar SaaS comercial multi-cliente | Avaliar após estabilização do produto principal |
| P4-002 | P4 | Escala | Reindexação é síncrona e direta | Pode ficar pesada com muitas versões | Introduzir fila apenas se volume real justificar |

---

## 9. Plano de Implementação

### Fase 1 — Estabilização

Objetivo:

Eliminar bloqueadores de execução, schema e ambiguidade estrutural.

Tarefas:

- [ ] P0-001 — Remover o mount `./init.sql:/docker-entrypoint-initdb.d/init.sql:ro` de `docker-compose.yml` ou substituir por script idempotente compatível com as migrations de `backend/src/BibliaOnline.Infrastructure/Persistence/Migrations`.
- [ ] P0-001 — Atualizar `README.md` e `database/README.md` para declarar migrations EF como fonte única de schema.
- [ ] P1-005 — Marcar explicitamente `backend/src` como backend ativo em `backend/README.md` ou `README.md`.
- [ ] P1-005 — Decidir destino de `backend/Biblia`: remover, arquivar em pasta `legacy/` ou documentar como não usado por Docker/build.

Critério de conclusão:

- Banco limpo sobe via Compose sem aplicar schema incompatível.
- API executa migrations EF e inicia.
- Documentação não instrui uso de schema divergente.
- Desenvolvedor novo sabe qual backend usar.

---

### Fase 2 — Segurança

Objetivo:

Remover riscos de acesso administrativo, brute force e secrets frágeis.

Tarefas:

- [ ] P1-001 — Alterar `AdminIndexingController.cs` para exigir `[Authorize]` e policy/role admin antes de aceitar reindexação.
- [ ] P1-001 — Criar uma política de autorização admin em `Program.cs`/infra de autenticação e documentar como conceder role admin.
- [ ] P1-001 — Registrar logs estruturados para reindexação com usuário, horário e resultado, sem registrar segredos.
- [ ] P1-002 — Implementar rate limiting em `POST /api/v1/auth/login` e `POST /api/v1/auth/register`.
- [ ] P1-002 — Implementar rate limiting em `GET /api/v1/search` e `POST /api/v1/admin/search/reindex`.
- [ ] P1-003 — Remover valores sensíveis reais ou previsíveis de `appsettings.json`; manter placeholders seguros e exigir override em produção.
- [ ] P1-003 — Ajustar Compose/Swarm para falhar quando `JWT_SIGNING_KEY`, `POSTGRES_PASSWORD` e `MEILI_MASTER_KEY` não forem definidos em ambiente de produção.
- [ ] P2-002 — Reduzir `Jwt__AccessTokenMinutes` padrão para janela menor e abrir tarefa de refresh token seguro.
- [ ] P2-007 — Condicionar Swagger por ambiente/configuração.

Critério de conclusão:

- Usuário sem permissão admin recebe 403 na reindexação.
- Tentativas excessivas de login/search/admin recebem 429.
- Produção não inicia com secrets padrão.
- Swagger não fica público sem decisão explícita.

---

### Fase 3 — Funcionalidades incompletas

Objetivo:

Fechar os fluxos que existem parcialmente e alinhar expectativa do usuário.

Tarefas:

- [ ] P2-001 — Definir contrato de favoritos: local-only, conta-only ou híbrido offline com sincronização.
- [ ] P2-001 — Atualizar `frontend/src/components/chapter-reader.tsx` para usar API quando autenticado e localStorage apenas como fallback/offline.
- [ ] P2-001 — Atualizar `frontend/src/app/favoritos/page.tsx` para explicar/mostrar a mesma fonte de dados da conta ou sincronizar com ela.
- [ ] P2-001 — Atualizar `frontend/src/app/perfil/page.tsx` para não misturar contadores locais com dados da conta sem rótulo claro.
- [ ] P2-004 — Ajustar `VerseSearchService.cs` para diferenciar busca sem resultados de busca indisponível.
- [ ] P3-001 — Remover aviso fixo de desenvolvimento da home ou condicionar por variável de ambiente.

Critério de conclusão:

- Um favorito salvo aparece de forma previsível nas telas relevantes.
- Histórico tem comportamento único e documentado.
- Falha de busca mostra mensagem adequada ao usuário.
- Home não exibe aviso de desenvolvimento em produção.

---

### Fase 4 — Banco e Dados

Objetivo:

Garantir integridade, importação completa e rastreabilidade dos textos.

Tarefas:

- [ ] P0-002 — Corrigir `imports/importer.ts` para rodar contra o schema EF atual em banco limpo.
- [ ] P0-002 — Validar `ON CONFLICT` do importador contra os índices reais da migration.
- [ ] P0-002 — Criar comando documentado para importar BSB/KJV2006 em ambiente local sem perda de dados.
- [ ] P2-006 — Registrar metadados de licença/fonte por versão bíblica no banco ou em tabela própria.
- [ ] P2-006 — Criar validação pós-importação com contagem de livros, capítulos e versículos esperados.
- [ ] P2-009 — Implementar cadastro inicial da `Biblica Open Nova Bíblia Viva 2007` (`ONBV`, português Brasil, Bíblia completa, CC BY-SA 4.0) com fonte, licença, copyright, URL e aviso de atribuição.
- [ ] P2-009 — Implementar importação da `World English Bible` (`WEB`, inglês, Bíblia completa, domínio público) a partir de formato de desenvolvedor do eBible.
- [ ] P2-009 — Implementar importação da `Berean Standard Bible` (`BSB`, inglês, Bíblia completa, domínio público) preservando atribuição recomendada.
- [ ] P2-009 — Avaliar inclusão de `Biblia Livre Para Todos` (`BLT`, português Brasil, Novo Testamento, CC BY-SA 4.0) como versão complementar, sem tratá-la como Bíblia completa.
- [ ] P2-009 — Avaliar `Open Translation Bible pt-BR` (`OTB-PT`) somente após confirmar formato importável confiável, pois a fonte pública principal encontrada é PDF/GitHub.
- [ ] P2-009 — Criar página ou seção pública `Licenças e créditos` no frontend exibindo, por versão, fonte, licença, copyright, link oficial e aviso de alterações quando houver.
- [ ] P2-009 — Bloquear importação de qualquer versão sem metadados mínimos de licença e fonte no payload do importador.
- [ ] P1-006 — Definir procedimento de backup e restore do PostgreSQL.
- [ ] P1-006 — Definir estratégia de reconstrução ou backup do índice Meilisearch.

Critério de conclusão:

- Importador roda em transação e conclui pelo menos uma versão completa em banco limpo.
- Contagens pós-importação batem com expectativa.
- `ONBV`, `WEB` e `BSB` aparecem no seletor de versões e abrem livros/capítulos corretamente.
- A página de licenças mostra créditos e condições de uso das versões importadas.
- O importador rejeita payload sem licença/fonte.
- Backup e restore foram testados em ambiente local/staging.

---

### Fase 5 — Backend e APIs

Objetivo:

Padronizar contratos, erros e robustez da API.

Tarefas:

- [ ] P2-003 — Adicionar middleware global de erro com `ProblemDetails` no backend ativo.
- [ ] P2-003 — Padronizar respostas de validação, conflito, não encontrado e erro inesperado.
- [ ] P2-007 — Documentar status HTTP e payloads no Swagger para auth, leitura, busca e `/me`.
- [ ] P2-004 — Incluir estado de degradação quando Meilisearch estiver indisponível.
- [ ] P2-006 — Criar endpoint ou rotina de health/readiness que verifique banco e Meilisearch.

Critério de conclusão:

- APIs retornam erros previsíveis sem stack trace.
- Swagger descreve contratos reais.
- Health/readiness permite monitorar dependências.

---

### Fase 6 — Frontend e UX

Objetivo:

Tornar a experiência consistente, acessível e pronta para usuários reais.

Tarefas:

- [ ] P2-001 — Unificar navegação entre rota SEO `/{book}/{chapter}` e rota direta `/read/{versionCode}/{bookSlug}/{chapter}` ou documentar papéis distintos.
- [ ] P2-001 — Adicionar estados de loading/erro claros para favoritos e histórico autenticados.
- [ ] P2-002 — Tratar expiração de token no interceptor Axios com logout controlado.
- [ ] P2-005 — Ajustar ESLint para ignorar `frontend/public/sw.js`, `frontend/public/workbox-*.js` e fallback PWA gerado.
- [ ] P3-002 — Revisar cartões/spacing em páginas de leitura para foco em texto e responsividade.
- [ ] P3-002 — Fazer revisão básica de acessibilidade em selects, botões de favorito, leitura por voz e navegação.

Critério de conclusão:

- Usuário entende onde seus dados são salvos.
- Token expirado não deixa a interface presa.
- Lint passa sem warnings de arquivos gerados.
- Fluxos principais funcionam em mobile e desktop.

---

### Fase 7 — Testes e Qualidade

Objetivo:

Criar uma rede mínima de regressão para auth, dados e fluxos principais.

Tarefas:

- [ ] P1-004 — Criar projeto de testes para `BibliaOnline.Application`/`Infrastructure` cobrindo registro, login e validações.
- [ ] P1-004 — Criar testes de API para `/auth/login`, `/auth/register`, `/me/favorites` e `/me/reading-history`.
- [ ] P1-004 — Criar testes para impedir IDOR em remoção de favoritos.
- [ ] P1-004 — Criar teste de importação em banco temporário ou container de PostgreSQL.
- [ ] P1-004 — Criar smoke test frontend para home, busca, login e leitura.
- [ ] P3-004 — Corrigir certificado local/CI e executar `npm audit --omit=dev` para frontend e imports.

Critério de conclusão:

- Pipeline local roda build, lint e testes.
- Testes cobrem auth, autorização, favoritos, histórico e importação.
- Auditoria de dependências gera resultado confiável.

---

### Fase 8 — Infraestrutura e Produção

Objetivo:

Preparar deploy seguro, observável e recuperável.

Tarefas:

- [ ] P2-008 — Adicionar healthchecks para `api`, `web`, `postgres` e `meilisearch` no Compose/Swarm quando aplicável.
- [ ] P1-006 — Documentar backup/restore com comandos testados e periodicidade.
- [ ] P3-003 — Adicionar logs estruturados mínimos para auth, reindexação, importação e falhas de dependência.
- [ ] P3-003 — Adicionar endpoint de health/readiness.
- [ ] P2-008 — Definir limites de recursos e restart policy adequados no Swarm.
- [ ] P2-008 — Garantir que PostgreSQL e Meilisearch não tenham portas públicas em produção.

Critério de conclusão:

- Deploy tem readiness/health.
- Falhas de banco/busca são detectáveis.
- Backup e restore funcionam.
- Serviços internos não ficam expostos publicamente.

---

### Fase 9 — Documentação

Objetivo:

Deixar o projeto operável por outro desenvolvedor ou agente sem redescobrir decisões.

Tarefas:

- [ ] P1-005 — Documentar backend ativo e status de `backend/Biblia`.
- [ ] P0-002 — Documentar fluxo completo de importação e licenças aceitas.
- [ ] P2-009 — Documentar versões iniciais recomendadas: `ONBV` para português, `WEB` e `BSB` para inglês; registrar que `BLT`, `OTB-PT` e `KJV` são opcionais/complementares.
- [ ] P1-003 — Documentar variáveis obrigatórias por ambiente sem expor valores.
- [ ] P1-006 — Documentar backup/restore.
- [ ] P2-007 — Atualizar OpenAPI/Swagger com autenticação e exemplos.
- [ ] P2-001 — Documentar comportamento offline/sincronização de favoritos e histórico.

Critério de conclusão:

- README permite subir dev, importar dados, testar e preparar produção.
- Secrets estão descritos por nome/finalidade, nunca por valor.
- Operações críticas têm passo a passo.

---

### Fase 10 — Validação Final

Objetivo:

Confirmar que a aplicação está pronta para avaliação de produção, sem P0/P1 abertos.

Tarefas:

- [ ] build de produção
- [ ] testes
- [ ] revisão de segurança
- [ ] smoke tests
- [ ] revisão de configuração
- [ ] revisão de banco
- [ ] revisão de logs
- [ ] revisão de backup/restore
- [ ] revisão de documentação
- [ ] validar `docker compose up` em banco limpo
- [ ] validar importação de ao menos uma versão completa
- [ ] validar reindexação protegida por admin
- [ ] validar busca com Meilisearch ativo e indisponível

Critério de conclusão:

- Nenhum P0/P1 permanece aberto.
- Principais fluxos passam manual e automaticamente.
- Configuração de produção não aceita secrets padrão.

---

## 10. Backlog Futuro

- P4-001 — Avaliar organizações, planos, assinaturas e licenciamento apenas se o produto virar SaaS comercial multi-cliente.
- P4-002 — Avaliar fila para reindexação se o volume de versões/textos tornar a operação síncrona pesada.
- Adicionar preferências por usuário no backend.
- Adicionar sincronização offline robusta com fila local e resolução de conflitos.
- Adicionar múltiplos idiomas de interface.
- Adicionar analytics de uso com privacidade e consentimento.

---

## 11. Riscos Técnicos

- Schema divergente entre `init.sql`, EF Core e importador.
  Mitigação: migrations EF como fonte única e importador validado contra banco limpo.

- Operação administrativa de reindexação mal protegida.
  Mitigação: autenticação, autorização admin, rate limiting e logs.

- Textos bíblicos completos sem validação de licença.
  Mitigação: registrar fonte/licença e aceitar apenas conteúdo compatível.

- Ausência de testes.
  Mitigação: suíte mínima antes de novas funcionalidades.

- Dois backends concorrentes.
  Mitigação: declarar backend ativo e remover/arquivar legado.

- Persistência de token em localStorage.
  Mitigação: reduzir expiração, endurecer XSS e avaliar cookies HttpOnly/refresh token.

- Meilisearch como dependência crítica sem fallback.
  Mitigação: health/readiness e resposta de degradação clara.

---

## 12. Dependências entre Tarefas

```text
P0-001
   ↓
P0-002
   ↓
P2-006
   ↓
P2-009
   ↓
P2-004
```

```text
P1-005
   ↓
P1-004
   ↓
P2-003
```

```text
P1-001
   ↓
P1-002
   ↓
P2-007
```

```text
P1-003
   ↓
P1-006
   ↓
P2-008
```

```text
P2-001
   ↓
P2-002
   ↓
P1-004
```

---

## 13. Ordem Recomendada de Execução

1. P0-001 — Corrigir origem única de schema e Compose.
2. P1-005 — Resolver duplicação/ambiguidade dos backends.
3. P0-002 — Corrigir e validar importador end-to-end.
4. P2-009 — Importar versões abertas iniciais: `ONBV`, `WEB` e `BSB`, com licenças e créditos.
5. P1-001 — Proteger endpoint administrativo.
6. P1-002 — Adicionar rate limiting.
7. P1-003 — Endurecer secrets/configuração.
8. P1-004 — Criar testes críticos.
9. P1-006 — Definir backup/restore.
10. P2-001 — Unificar favoritos/histórico e UX offline.
11. P2-003 — Padronizar erros da API.
12. P2-004 — Melhorar degradação da busca.
13. P2-005 — Limpar sinal do lint.
14. P2-007 — Completar OpenAPI e condicionar Swagger.
15. P2-008 — Completar healthchecks/produção.
16. P3/P4 — Melhorias e evolução comercial.

---

## 14. Critérios para Produção

O projeto somente estará pronto quando:

- [ ] P0 = 0
- [ ] P1 = 0
- [ ] P2 obrigatórios concluídos
- [ ] build passa
- [ ] aplicação inicia corretamente
- [ ] principais fluxos funcionam
- [ ] autenticação validada
- [ ] autorização validada
- [ ] dados protegidos
- [ ] secrets protegidos
- [ ] testes críticos passam
- [ ] logs disponíveis
- [ ] configuração de produção documentada
- [ ] backup definido
- [ ] restore definido
- [ ] documentação atualizada
- [ ] importação completa validada
- [ ] licenças dos textos documentadas
- [ ] versões abertas iniciais importadas e creditadas
- [ ] reindexação protegida por admin
- [ ] busca validada com e sem Meilisearch

---

## 15. Status Atual

STATUS: NÃO PRONTO PARA PRODUÇÃO

Motivos:

- Existe P0 de schema/Compose incompatível.
- Importação completa ainda não está validada.
- Versões abertas em português/inglês ainda não foram importadas e creditadas no produto.
- Endpoint administrativo de reindexação tem proteção insuficiente.
- Não há testes automatizados próprios.
- Secrets/defaults de desenvolvimento exigem endurecimento.
- Não há plano validado de backup/restore.
- Favoritos/histórico têm comportamento inconsistente entre localStorage e conta.

Validações executadas:

- `dotnet build backend/BibliaOnline.sln --no-restore`: sucesso, 0 avisos, 0 erros.
- `dotnet test backend/BibliaOnline.sln --no-restore`: sucesso, porém sem projetos de teste próprios encontrados.
- `npm run build` em `frontend`: sucesso.
- `npm run lint` em `frontend`: 0 erros e 129 warnings em arquivos PWA gerados (`public/sw.js`, `public/workbox-*.js`, `public/fallback-*.js`).
- `npm run build` em `imports`: sucesso.
- `npm audit --omit=dev` em `frontend` e `imports`: não concluído por falha local de certificado ao acessar `registry.npmjs.org`.

---

## 16. Próxima Tarefa Recomendada

ID:

P0-001

Descrição:

Corrigir a inicialização do banco para que Docker Compose não aplique `init.sql` incompatível com as migrations EF do backend ativo.

Arquivos envolvidos:

- `docker-compose.yml`
- `init.sql`
- `database/README.md`
- `README.md`
- `backend/src/BibliaOnline.Infrastructure/Persistence/Migrations/20260511000404_InitialCreate.cs`

Objetivo:

Garantir que um ambiente limpo use apenas o schema esperado pela API e pelo importador atualizado.

Critério de conclusão:

- `docker compose up` em volume PostgreSQL novo inicia a API sem erro de schema.
- Tabelas criadas correspondem às migrations EF.
- `init.sql` não é mais aplicado indevidamente.
- Documentação orienta migrations EF como fonte única.

Complexidade:

S

Risco da alteração:

Médio

Dependências:

Nenhuma.

---

STATUS: PRONTO PARA INICIAR IMPLEMENTAÇÃO
