# Arquitetura Alvo

## Objetivo

Definir uma arquitetura alvo incremental para transformar o projeto em uma aplicação profissional de leitura bíblica, sem reescrita total e sem introduzir complexidade desnecessária.

A direção recomendada é preservar o backend ativo em `backend/src`, preservar o frontend Next.js e reorganizar gradualmente responsabilidades por domínio/feature.

## Princípios

- Evolução incremental.
- Uma fonte única para schema de banco: EF Core migrations.
- Uma fonte única para o backend oficial: `backend/src`.
- Regras de domínio fora da interface.
- Busca bíblica isolada como módulo crítico.
- Conteúdo bíblico com licença e atribuição rastreáveis.
- Segurança e configuração explícitas por ambiente.
- Testes para comportamento crítico, não cobertura artificial.

## Visão geral alvo

```text
biblia-online/
├── frontend/
│   └── src/
│       ├── app/
│       ├── modules/
│       │   ├── bible/
│       │   ├── reading/
│       │   ├── search/
│       │   ├── user-library/
│       │   ├── auth/
│       │   └── preferences/
│       ├── shared/
│       │   ├── components/
│       │   ├── hooks/
│       │   ├── lib/
│       │   ├── types/
│       │   └── ui/
│       └── config/
├── backend/
│   ├── src/
│   │   ├── BibliaOnline.Api/
│   │   ├── BibliaOnline.Application/
│   │   ├── BibliaOnline.Domain/
│   │   └── BibliaOnline.Infrastructure/
│   └── tests/
│       ├── BibliaOnline.UnitTests/
│       ├── BibliaOnline.IntegrationTests/
│       └── BibliaOnline.ApiTests/
├── imports/
├── docs/
├── docker/
└── database/
```

Essa estrutura é alvo, não uma mudança única. A migração deve acontecer por pequenos passos.

## Backend alvo

### Camadas preservadas

Preservar a divisão atual:

- `Domain`
- `Application`
- `Infrastructure`
- `Api`

Essa separação é adequada ao tamanho do produto.

### Ajustes recomendados

#### Domain

Responsável por conceitos fundamentais:

- `Language`
- `BibleVersion`
- `Book`
- `BookTitle`
- `Verse`
- `BibleReference`
- `VerseRange`
- `ReadingPosition`
- `FavoriteVerse`
- `ReadingHistoryEntry`

Adicionar de forma incremental:

- objeto de valor `BibleReference`;
- parser/formatter de referências;
- validações de capítulo e versículo quando houver metadados suficientes.

Evitar:

- regras de autenticação;
- DTOs HTTP;
- dependência de EF, Meilisearch ou ASP.NET.

#### Application

Responsável por casos de uso e contratos:

- leitura de versões/livros/capítulos;
- busca;
- favoritos;
- histórico;
- autenticação;
- importação validada;
- metadados de licença.

Adicionar:

- erros de domínio/aplicação padronizados;
- DTOs explícitos para respostas;
- interfaces para clock, busca e importação quando necessário;
- validators para endpoints que hoje dependem de validação manual.

#### Infrastructure

Responsável por:

- EF Core;
- PostgreSQL;
- Meilisearch;
- JWT;
- BCrypt;
- cache;
- seed e bootstrap.

Evolução:

- evitar carregar todos os versículos em memória na reindexação;
- adicionar health checks;
- configurar logs estruturados;
- separar seed mínimo de importação real.

#### Api

Responsável por:

- controllers;
- autenticação/autorização;
- CORS;
- rate limiting;
- ProblemDetails;
- Swagger condicionado por ambiente;
- current user.

Padrões alvo:

- respostas simples e consistentes;
- status HTTP corretos;
- erros centralizados;
- nenhum stack trace para usuário;
- policies para endpoints administrativos.

## Frontend alvo

## Organização por módulos

### `modules/bible`

Responsável por:

- versões;
- idiomas;
- livros;
- capítulos;
- tipos de domínio bíblico;
- helpers de referência bíblica no cliente.

### `modules/reading`

Responsável por:

- experiência principal de leitura;
- navegação entre capítulos;
- seleção de versículos;
- controles de leitura;
- TTS;
- preferências de legibilidade aplicadas à leitura.

### `modules/search`

Responsável por:

- formulário de busca;
- filtros;
- paginação;
- resultados;
- destaques;
- estados de indisponibilidade.

### `modules/user-library`

Responsável por:

- favoritos;
- histórico;
- futura anotação/highlight se aprovada;
- sincronização entre local/offline e conta.

### `modules/auth`

Responsável por:

- login;
- registro;
- sessão;
- expiração;
- logout;
- integração com cliente HTTP.

### `modules/preferences`

Responsável por:

- tema;
- versão padrão;
- tamanho de fonte;
- espaçamento de leitura;
- preferências offline.

## Estado alvo no frontend

Separar:

- estado de sessão;
- estado visual;
- preferências persistidas;
- cache de conteúdo público;
- dados do usuário sincronizáveis.

Recomendação:

- manter TanStack Query para dados vindos da API;
- manter Zustand para preferências locais;
- evitar que favoritos/histórico autenticados vivam apenas em Zustand;
- criar camada clara para fallback offline.

## Banco de dados alvo

Manter PostgreSQL com EF Core migrations como fonte única.

Modelo alvo mínimo:

- `languages`
- `bible_versions`
- `books`
- `book_titles`
- `verses`
- `users`
- `favorite_verses`
- `reading_history`
- `bible_version_licenses` ou campos equivalentes em `bible_versions`

Metadados de licença recomendados:

- `license_name`
- `license_url`
- `source_name`
- `source_url`
- `copyright_notice`
- `attribution_required`
- `share_alike_required`
- `allow_commercial_use`
- `allow_derivatives`
- `imported_at_utc`
- `content_hash`

Não adicionar tabela de `chapters` sem justificativa clara. O schema atual funciona com capítulo como número dentro de `verses`; uma tabela explícita só se justifica se houver metadados de capítulo, contagens oficiais, títulos, áudio por capítulo ou validação forte de navegação.

## Conteúdo bíblico alvo

Versões iniciais recomendadas:

- Português: `ONBV`, Biblica Open Nova Bíblia Viva 2007, Bíblia completa, CC BY-SA 4.0.
- Inglês: `WEB`, World English Bible, domínio público.
- Inglês: `BSB`, Berean Standard Bible, domínio público desde 2023-04-30.

Versões complementares:

- `BLT`, Biblia Livre Para Todos, português Brasil, Novo Testamento, CC BY-SA 4.0.
- `OTB-PT`, Open Translation Bible pt-BR, Bíblia completa, CC BY-SA 4.0 ajustada, avaliar formato e qualidade antes de importar.
- `KJV`, King James Version, domínio público em muitos países, com cautela para distribuição no Reino Unido.

Regra alvo:

- nenhuma versão entra no banco sem metadados de licença e fonte;
- a interface deve exibir página de licenças e créditos;
- qualquer alteração textual deve ser rastreada.

## Busca alvo

Manter Meilisearch.

Índice alvo:

- `id`
- `bibleVersionId`
- `versionCode`
- `languageCode`
- `bookId`
- `bookSlug`
- `bookTitle`
- `canonicalNumber`
- `chapterNumber`
- `verseNumber`
- `text`

Filtros:

- versão;
- idioma;
- livro;
- capítulo;
- testamento, quando modelado.

Melhorias:

- diferenciar indisponibilidade de ausência de resultados;
- reindexação protegida por admin;
- reindexação em lotes sem carregar tudo em memória;
- observabilidade de tempo e volume indexado.

## Segurança alvo

Prioridades:

- proteger endpoint administrativo com policy admin;
- adicionar rate limiting;
- validar configuração crítica no startup;
- condicionar Swagger;
- reduzir vida do access token;
- avaliar cookie HttpOnly/SameSite ou refresh token seguro;
- definir headers de segurança;
- garantir CORS explícito por ambiente.

## Observabilidade alvo

Mínimo recomendado:

- health check de API;
- readiness para PostgreSQL e Meilisearch;
- logs estruturados para auth, busca, reindexação e importação;
- correlação por request;
- não registrar tokens, senhas, secrets ou conteúdo privado.

## Testes alvo

### Unitários

- parser de referência bíblica;
- validações de login/registro;
- regras de favoritos/histórico;
- parsing de USFM/XML/JSON.

### Integração

- migrations EF;
- importador em banco temporário;
- endpoints de auth;
- endpoints `/me`;
- busca com Meilisearch.

### E2E/smoke

- abrir home;
- selecionar versão;
- listar livros;
- abrir capítulo;
- navegar capítulo anterior/próximo;
- buscar termo;
- abrir resultado;
- login;
- favoritar versículo.

## Infraestrutura alvo

### Desenvolvimento

- Compose local com PostgreSQL, Meilisearch, API e web.
- Banco inicializado apenas por EF migrations.
- Portas de banco e Meilisearch expostas apenas para dev.

### Produção

- banco e busca em rede privada.
- secrets obrigatórios.
- healthchecks.
- backup/restore documentado.
- imagens versionadas.
- TLS via proxy.
- logs coletáveis.

## Estratégia de migração

1. Estabilizar schema e Compose.
2. Declarar backend ativo e destino do backend legado.
3. Corrigir importador.
4. Importar versões abertas com licença.
5. Proteger endpoints críticos.
6. Unificar UX de favoritos/histórico.
7. Modularizar frontend aos poucos por domínio.
8. Criar testes antes de refatorações grandes.
9. Melhorar busca, observabilidade e deploy.

## O que preservar

- Stack principal.
- Clean Architecture do backend ativo.
- EF Core migrations como estratégia.
- Meilisearch para busca.
- Next.js App Router.
- Rotas compartilháveis de leitura.
- TTS via navegador.
- Tema claro/escuro.

## O que refatorar

- Estado e UX de favoritos/histórico.
- Organização do frontend por módulos.
- Erros e respostas da API.
- Importador e metadados de licença.
- Configuração por ambiente.
- Endpoint administrativo.
- Lint/qualidade e testes.

## O que reconstruir

Reconstrução total não é recomendada.

Partes que podem ser reconstruídas parcialmente:

- importador bíblico, se a correção incremental ficar mais cara que separar fonte, parser, validação e persistência;
- páginas de leitura, caso a unificação das rotas mostre duplicação difícil de manter;
- backend legado `backend/Biblia`, que deve ser removido/arquivado ou tratado como referência histórica, não mantido em paralelo.

## Status

STATUS: ARQUITETURA ALVO DEFINIDA PARA EXECUÇÃO INCREMENTAL
