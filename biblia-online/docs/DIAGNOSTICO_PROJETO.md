# Diagnóstico do Projeto

## Visão geral

O projeto `biblia-online` é uma aplicação de leitura bíblica com frontend em Next.js, backend em ASP.NET Core, banco PostgreSQL, busca com Meilisearch, PWA opcional, autenticação JWT, favoritos, histórico de leitura e importador TypeScript para textos bíblicos.

O objetivo atual da aplicação é permitir que usuários leiam a Bíblia por versões, livros e capítulos, pesquisem versículos, ouçam capítulos por síntese de voz do navegador e salvem dados pessoais de leitura.

Estado geral:

- O backend ativo em `backend/src` compila.
- O frontend compila para produção.
- O importador TypeScript compila.
- A arquitetura principal está desenhada, mas ainda existe duplicação estrutural e desalinhamento entre banco, importador e Compose.
- O produto ainda não está pronto para produção.

Maturidade estimada: MVP inicial.

## Stack utilizada

### Frontend

- Next.js 15 App Router.
- React 19.
- TypeScript.
- TailwindCSS v4.
- Shadcn/Base UI.
- Zustand com persistência local.
- TanStack Query.
- Axios.
- PWA com `@ducanh2912/next-pwa`, habilitado por `ENABLE_PWA=1`.

### Backend

- .NET 8.
- ASP.NET Core Web API.
- Entity Framework Core com Npgsql.
- FluentValidation.
- JWT Bearer.
- BCrypt para senha.
- Swagger/OpenAPI básico.

### Banco e busca

- PostgreSQL 16.
- Meilisearch 1.11.
- Migrations EF Core em `backend/src/BibliaOnline.Infrastructure/Persistence/Migrations`.
- Seed mínimo em `SampleBibleSeed`.

### Infraestrutura

- `docker-compose.yml` para ambiente local.
- `docker/backend.Dockerfile`.
- `docker/frontend.Dockerfile`.
- Exemplo de Swarm + Traefik em `docker/swarm/stack.yml`.

## Arquitetura atual

### Frontend

Local: `frontend/src`

- `app/`: rotas Next.js.
- `components/`: componentes UI e componentes de leitura.
- `stores/`: Zustand para autenticação, preferências, favoritos locais, histórico local e cache local.
- `lib/`: cliente HTTP, helpers de ambiente, SEO e tipos.

Rotas relevantes:

- `/`
- `/livros`
- `/livros/[versionCode]`
- `/[book]`
- `/[book]/[chapter]`
- `/read/[versionCode]/[bookSlug]/[chapter]`
- `/buscar`
- `/search`
- `/login`
- `/conta`
- `/perfil`
- `/favoritos`

### Backend

Backend ativo: `backend/src`

- `BibliaOnline.Domain`: entidades.
- `BibliaOnline.Application`: DTOs, validações e interfaces.
- `BibliaOnline.Infrastructure`: EF Core, serviços, seed, JWT e Meilisearch.
- `BibliaOnline.Api`: controllers, CORS, Swagger, autenticação e current user.

Existe outro backend em `backend/Biblia`, com solução, API, Application, Domain, Infrastructure e Persistence próprios. Ele parece legado ou paralelo e não é o alvo dos Dockerfiles.

### APIs

Endpoints ativos encontrados:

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

### Banco

Entidades/tabelas esperadas pelo EF:

- `languages`
- `bible_versions`
- `books`
- `book_titles`
- `verses`
- `users`
- `favorite_verses`
- `reading_history`

O arquivo `init.sql` da raiz define outro desenho de banco, com tabela `chapters`, colunas snake_case e estruturas que não batem com a migration ativa. Esse é o maior risco imediato de dados/execução.

### Integrações

- Meilisearch: indexa documentos de versículos.
- Fontes bíblicas candidatas: eBible, Biblica Open, Berean Bible, Open Bible.

## Funcionalidades mapeadas

| Funcionalidade | Status | Local |
|---|---|---|
| Leitura por capítulos | Existente | `frontend/src/app/[book]/[chapter]`, `ReaderController.cs` |
| Listagem de versões | Existente | `VersionsController.cs`, `site-header.tsx` |
| Listagem de livros | Existente | `VersionsController.cs`, rotas `/livros` |
| Busca textual | Parcial | `SearchController.cs`, `VerseSearchService.cs`, `/buscar` |
| Login/registro | Existente | `AuthController.cs`, `AuthService.cs`, `/login` |
| Favoritos autenticados | Parcial | `MeController.cs`, `/conta`, `/read/...` |
| Favoritos locais/offline | Parcial | `bible-store.ts`, `chapter-reader.tsx`, `/favoritos` |
| Histórico autenticado | Parcial | `MeController.cs`, `/conta`, `/read/...` |
| Histórico local/offline | Parcial | `bible-store.ts`, `chapter-reader.tsx`, `/perfil` |
| Leitura por áudio/TTS | Existente | `reader-verse-list.tsx` |
| Tema claro/escuro | Existente | `theme-toggle.tsx`, `bible-store.ts` |
| Preferência de versão | Existente local | `site-header.tsx`, `bible-store.ts` |
| Leitura offline/PWA | Parcial | `next.config.ts`, `public/offline.html` |
| Marcações/highlights | Não existente | Não encontrado |
| Anotações | Não existente | Não encontrado |
| Planos de leitura | Não existente | Não encontrado |
| Progresso de leitura completo | Parcial | Histórico por capítulo |
| Referências cruzadas | Não existente | Não encontrado |
| Compartilhamento | Não existente/primitivo | Links de rotas compartilháveis existem |

## Pontos positivos

- Backend ativo já está organizado em camadas.
- Entidades principais do domínio bíblico já existem.
- Senhas usam BCrypt.
- JWT valida issuer, audience, assinatura e expiração.
- Endpoints de dados pessoais usam `UserId` do token.
- EF Core reduz risco de injection em queries atuais.
- Meilisearch é uma escolha adequada para busca textual.
- Dockerfiles existem para API e frontend.
- Frontend usa App Router e rotas amigáveis para SEO.
- Há documentação inicial de arquitetura, deploy e banco.
- Importador usa transação para cada versão.

## Problemas encontrados

| Severidade | Problema | Localização | Impacto | Risco | Solução recomendada |
|---|---|---|---|---|---|
| Crítica | Schema manual incompatível com EF | `init.sql`, `docker-compose.yml`, migrations EF | Ambiente novo pode criar banco inválido | Alto | Remover `init.sql` do Compose ou alinhar totalmente ao EF |
| Crítica | Importação completa não comprovada | `imports/importer.ts`, `imports/output/import.log` | Produto depende de seed mínimo | Alto | Corrigir importador contra schema atual e validar em banco limpo |
| Alta | Endpoint admin anônimo com header secreto | `AdminIndexingController.cs` | Reindexação pode ser abusada se segredo vazar | Alto | Exigir autenticação, role/policy admin e rate limit |
| Alta | Ausência de testes próprios | `backend`, `frontend`, `imports` | Regressões passam despercebidas | Alto | Criar testes unitários, integração e smoke/E2E |
| Alta | Dois backends C# concorrentes | `backend/src`, `backend/Biblia` | Manutenção confusa e risco de alterar backend errado | Médio | Declarar ativo, arquivar ou remover legado |
| Alta | Secrets/defaults de desenvolvimento | `appsettings.json`, `docker-compose.yml`, `.env.example` | Uso acidental em produção | Alto | Validar variáveis obrigatórias por ambiente |
| Alta | Sem backup/restore definido | `docs/deploy-swarm.md`, `docker/*` | Perda de dados | Alto | Documentar e testar backup/restore |
| Média | JWT persistido no localStorage | `auth-store.ts` | XSS pode roubar token | Médio | Reduzir vida do access token e avaliar cookie HttpOnly |
| Média | Sem rate limiting | `Program.cs`, controllers | Brute force e abuso de busca/admin | Médio | Adicionar políticas por endpoint |
| Média | Swagger sempre habilitado | `Program.cs` | Exposição desnecessária em produção | Médio | Condicionar por ambiente/config |
| Média | Favoritos/histórico duplicados | `bible-store.ts`, `/conta`, `/favoritos`, `/perfil` | UX inconsistente e perda percebida de dados | Médio | Definir estratégia única com modo offline claro |
| Média | Busca falha como lista vazia | `VerseSearchService.cs` | Usuário confunde indisponibilidade com sem resultados | Médio | Retornar erro controlado ou sinal de degradação |
| Média | Compose expõe banco e Meilisearch | `docker-compose.yml` | Perigoso se usado fora de dev | Médio | Marcar dev-only e criar configuração de produção fechada |
| Média | Lint analisa arquivos gerados PWA | `frontend/public/sw.js`, `workbox-*.js` | 129 warnings reduzem confiança no lint | Baixo | Ajustar ignore do ESLint |
| Baixa | Home contém aviso de desenvolvimento | `frontend/src/app/page.tsx` | Aparência não comercial | Baixo | Condicionar por ambiente ou remover no lançamento |

## Dívida técnica

- Duplicação estrutural entre `backend/src` e `backend/Biblia`.
- Duplicação funcional entre rota SEO de leitura e rota `/read`.
- Duplicação de estado entre favoritos/histórico locais e autenticados.
- Importador acoplado a nomes de colunas do EF e com histórico de falhas.
- Documentação fragmentada: há `PLANO_IMPLEMENTACAO.md` na raiz e agora a documentação alvo deve ficar em `docs/`.
- Ausência de ADRs.
- Ausência de testes próprios.
- Ausência de middleware global de erro no backend ativo.
- Ausência de parser/modelo tipado de referência bíblica.
- Tratamento de indisponibilidade do Meilisearch não diferencia erro de busca vazia.
- Arquivos gerados de PWA impactam análise estática.

## Segurança

Riscos principais:

- endpoint admin frágil;
- rate limiting ausente;
- tokens em localStorage;
- secrets/defaults de desenvolvimento;
- Swagger sempre exposto;
- serviços internos expostos em Compose;
- headers de segurança não definidos explicitamente;
- logs/erros ainda sem política central documentada.

Não foram encontrados uploads de usuário nem execução de comandos baseada em entrada externa no fluxo principal.

## Desempenho

Pontos adequados:

- Conteúdo bíblico é servido por queries simples e indexadas.
- Meilisearch evita busca textual pesada no PostgreSQL.
- Frontend usa renderização estática/dinâmica conforme rota.

Riscos:

- Reindexação carrega todos os versículos em memória antes de enviar ao Meilisearch.
- Sem paginação por cursor ou total real na busca.
- Sem cache HTTP explícito para capítulos/livros/versões.
- Sync do Meilisearch no startup pode atrasar inicialização quando houver muitas versões.

## Experiência de leitura

Pontos positivos:

- Coluna de leitura relativamente controlada.
- Rotas por livro/capítulo são compartilháveis.
- Há navegação entre capítulos.
- Há TTS no navegador.
- Tema claro/escuro existe.

Pontos a melhorar:

- O conteúdo bíblico compete com muitos cartões e textos auxiliares.
- Favoritos e histórico têm comportamento diferente conforme rota.
- Botões de capítulo seguinte não validam existência do próximo capítulo antes do clique.
- Leitura mobile precisa ser validada como fluxo principal, não apenas como responsividade desktop.
- Preferências como tamanho de fonte e espaçamento ainda não existem.

## Riscos de refatoração

- Quebrar URLs públicas `/{book}/{chapter}` e `/read/{versionCode}/{bookSlug}/{chapter}`.
- Perder favoritos/histórico locais ao alterar stores.
- Alterar schema sem migration/rollback e perder dados.
- Quebrar importador ao mudar modelo de livros/capítulos/versículos.
- Reindexar Meilisearch com documentos incompletos.
- Misturar reforma estrutural com novas features e dificultar identificação de regressões.

## Validações executadas

- `dotnet build backend/BibliaOnline.sln --no-restore`: sucesso.
- `dotnet test backend/BibliaOnline.sln --no-restore`: sucesso, mas sem projetos de teste próprios encontrados.
- `npm run build` em `frontend`: sucesso.
- `npm run lint` em `frontend`: 0 erros, 129 warnings em artefatos PWA gerados.
- `npm run build` em `imports`: sucesso.
- `npm audit --omit=dev` em `frontend` e `imports`: não concluído por erro local de certificado ao acessar `registry.npmjs.org`.

## Status

STATUS: AUDITORIA INICIAL CONCLUÍDA

STATUS DO PRODUTO: NÃO PRONTO PARA PRODUÇÃO
