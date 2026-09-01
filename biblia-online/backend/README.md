# Backend

O backend ativo do projeto fica em `backend/src` e é a implementação usada por:

- `backend/BibliaOnline.sln`
- `docker/backend.Dockerfile`
- `docker-compose.yml`
- `docker/swarm/stack.yml`

A pasta `backend/Biblia` contém uma implementação paralela/legada com solução e projetos próprios. Ela não deve receber novas funcionalidades até uma decisão explícita de arquivamento, remoção ou migração de algum trecho útil.

## Estrutura ativa

- `src/BibliaOnline.Domain`: entidades e conceitos centrais.
- `src/BibliaOnline.Application`: DTOs, validações e contratos.
- `src/BibliaOnline.Infrastructure`: EF Core, PostgreSQL, Meilisearch, JWT, BCrypt e bootstrap.
- `src/BibliaOnline.Api`: controllers, autenticação, CORS e Swagger.

## Validação básica

```powershell
dotnet build BibliaOnline.sln --no-restore
dotnet test BibliaOnline.sln --no-restore
```
