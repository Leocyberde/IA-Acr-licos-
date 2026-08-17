# Sistema de Precificação para Acrílicos

Sistema web para registrar clientes, projetos e orçamentos e aprender com as
decisões reais de preço do proprietário.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the FastAPI server
  (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: FastAPI + Uvicorn
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/api-server/python_app/` — FastAPI application, configuration,
  database access and authentication.
- `lib/db/src/schema/` — PostgreSQL schema source of truth.
- `lib/api-spec/openapi.yaml` — API contract source of truth.
- `docs/arquitetura-e-planejamento.md` — architecture and rollout decisions.
- `docs/modelo-de-dados.md` — database entities and relationships.

## Architecture decisions

- FastAPI is the single active backend runtime; the original Express scaffold
  was replaced after explicit confirmation because the product specification
  requires Python/FastAPI.
- PostgreSQL remains the source of truth, while Drizzle defines the shared
  development schema and FastAPI accesses it with psycopg.
- Clerk is the managed authentication provider. A first authenticated local
  user is provisioned as administrator; subsequent users start as employees.
- Clerk/n8n/AI services are not required for health, readiness or core API
  availability.

## Product

The current backend exposes health/readiness checks, Clerk-backed authentication,
local user provisioning, role authorization, customer CRUD, product catalog,
customer projects, derived customer history metrics and audit records over the
PostgreSQL model for the future quote and pricing workflows.

## User preferences

- Build carefully in validated stages and do not advance a stage without
  validating the previous one.

## Gotchas

- Run API codegen after every OpenAPI change:
  `pnpm --filter @workspace/api-spec run codegen`.
- The browser uses Clerk session cookies; bearer tokens are supported for
  non-browser API clients.
- The first authenticated Clerk user becomes `admin` only when the local users
  table is empty. Additional users are provisioned as `employee`.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
