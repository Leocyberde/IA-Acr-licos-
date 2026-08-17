# Backend, autenticação, clientes, produtos e projetos — Etapas 3 a 5

## Runtime

O backend ativo é FastAPI com Uvicorn em `artifacts/api-server/python_app`.
O workflow gerenciado continua expondo o serviço em `/api`, mas agora inicia
Python em vez do scaffold Express anterior.

O backend possui:

- configuração por variáveis de ambiente;
- conexão PostgreSQL com `psycopg`;
- logs estruturados de requisição com identificador;
- CORS configurável;
- health check sem dependência de banco;
- readiness check que valida o banco;
- documentação OpenAPI;
- tratamento de sessão e autorização por perfil.

## Autenticação Clerk

O Clerk gerenciado foi provisionado para o projeto. O backend aceita:

- sessão web pelo cookie Clerk `__session`;
- token Bearer JWT para clientes que não possuem cookie.

O token é validado usando:

- assinatura RS256;
- chave pública obtida do JWKS do domínio Clerk;
- emissor esperado derivado da chave pública configurada;
- presença de `sub`, `iss` e `exp`.

O backend não registra tokens, cookies ou chaves nos logs.

## Provisionamento local

No primeiro acesso autenticado:

1. o backend valida a sessão Clerk;
2. busca o perfil do usuário na API do Clerk usando a chave secreta do
   servidor;
3. grava o usuário local pelo `auth_subject`;
4. atribui `admin` se a tabela local estiver vazia;
5. atribui `employee` aos usuários seguintes.

Usuários inativados no PostgreSQL continuam impedidos de acessar a aplicação,
mesmo que a sessão Clerk seja válida.

## Endpoints atuais

| Endpoint | Acesso | Finalidade |
|---|---|---|
| `GET /api/healthz` | público | confirma que o processo está ativo |
| `GET /api/readyz` | público | confirma que API e PostgreSQL estão prontos |
| `GET /api/openapi.json` | público | contrato OpenAPI |
| `GET /api/docs` | público | documentação interativa |
| `GET /api/me` | autenticado | retorna o usuário local atual |
| `GET /api/admin/ping` | administrador | valida autorização de administrador |
| `GET /api/customers` | autenticado | lista, busca e pagina clientes com métricas derivadas |
| `POST /api/customers` | autenticado | cadastra um cliente |
| `GET /api/customers/{id}` | autenticado | consulta um cliente e seu histórico agregado |
| `PATCH /api/customers/{id}` | autenticado | atualiza dados cadastrais |
| `POST /api/customers/{id}/deactivate` | autenticado | desativa sem apagar o histórico |
| `GET /api/products` | autenticado | lista e busca produtos ativos do catálogo |
| `POST /api/products` | autenticado | cadastra um produto e seus defaults |
| `GET /api/products/{id}` | autenticado | consulta um produto |
| `PATCH /api/products/{id}` | autenticado | atualiza dados e defaults |
| `POST /api/products/{id}/deactivate` | autenticado | desativa um produto sem apagar o cadastro |
| `GET /api/projects` | autenticado | lista projetos por cliente ou busca textual |
| `POST /api/projects` | autenticado | cadastra um projeto de cliente |
| `GET /api/projects/{id}` | autenticado | consulta um projeto com referência do cliente |
| `PATCH /api/projects/{id}` | autenticado | atualiza dados do projeto |

## Critérios validados

- O serviço FastAPI inicia pelo workflow existente.
- `/api/healthz` retorna `200`.
- `/api/readyz` retorna `200` quando o PostgreSQL está acessível.
- `/api/me` retorna `401` sem autenticação.
- `/api/admin/ping` retorna `401` sem autenticação.
- As rotas de clientes exigem autenticação e retornam `401` sem sessão.
- O serviço de clientes calcula projetos, orçamentos, aceites e totais
  diretamente do histórico PostgreSQL.
- A consulta de métricas foi validada em transação com rollback, sem deixar
  dados de teste no banco.
- Produtos validam SKU único, valores padrão não negativos e status ativo.
- Projetos exigem cliente ativo e retornam um resumo do cliente relacionado.
- As consultas de produtos e projetos foram validadas em transação com rollback.
- O typecheck completo do workspace passa.

## Limites das etapas 3 a 5

Ainda não foram implementados:

- telas de login;
- endpoints de orçamento e itens;
- sincronização de usuários em lote;
- regras comerciais;
- integração com n8n.

Esses itens entram nas etapas seguintes, usando este backend como base.
