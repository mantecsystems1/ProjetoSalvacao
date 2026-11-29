# Backend

O backend ativo do projeto fica em `backend/src` e é a implementação usada por:

- `backend/BibliaOnline.sln`
- `docker/backend.Dockerfile`
- `docker-compose.yml`
- `docker/swarm/stack.yml`


## Estrutura ativa

- `src/BibliaOnline.Domain`: entidades e conceitos centrais.
- `src/BibliaOnline.Application`: DTOs, validações e contratos.
- `src/BibliaOnline.Infrastructure`: EF Core, PostgreSQL, Meilisearch, JWT, BCrypt, bootstrap e os serviços de aplicação.
- `tests/BibliaOnline.Api.Tests`: testes de integração da API (WebApplicationFactory + SQLite em memória, sem Docker).
- `tests/BibliaOnline.Infrastructure.Tests`: testes unitários (JWT, parser de referências).
- `src/BibliaOnline.Api`: controllers, autenticação, CORS e Swagger.

## Validação básica

```powershell
dotnet build BibliaOnline.sln --no-restore
dotnet test BibliaOnline.sln --no-restore
```

## Decisões

- **Serviços em Infrastructure.** Os serviços (`BibleReaderService`, `AuthService`, etc.) usam o `AppDbContext` direto, e o EF Core faz o papel de repositório. Levá-los para Application exigiria uma camada de repositórios que só repassaria as chamadas. A Application guarda os contratos (`IBibleReaderService`...), DTOs e validações, e os controllers só conhecem esses contratos.
- **Erros.** Toda resposta de erro é `application/problem+json` (ProblemDetails), com as extensões `message` e, em validação, `errors[]`.
- **Admin.** O papel de administrador vem da coluna `users.IsAdmin`, nunca do cadastro (veja `docs/PRODUCAO.md`).
