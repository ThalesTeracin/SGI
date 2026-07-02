# ARCHITECTURE.md — Arquitetura do SGI

## 1. Visão Macro

```
┌──────────────┐     HTTPS      ┌──────────────┐     TCP      ┌──────────────┐
│   Client     │ ◄─────────────► │   Express    │ ◄──────────► │  PostgreSQL  │
│  React/Vite  │    REST/JSON   │  API Server   │    Prisma    │   Database   │
│  Port :5173  │                │  Port :3001   │              │   Port :5432  │
└──────────────┘                └──────────────┘              └──────────────┘
```

- **Frontend:** SPA React servida pelo Vite dev server (porta 5173).
- **Backend:** API REST com Express (porta 3001).
- **Banco:** PostgreSQL com schema compartilhado e isolamento por `tenant_id`.

---

## 2. Estrutura do Projeto

```
Saas/
├── REQUIREMENTS.md          # Especificação completa do sistema
├── AGENTS.md                # Memória permanente para IA
├── ROADMAP.md               # Fases de desenvolvimento
├── ARCHITECTURE.md          # Este arquivo
├── .env.example             # Variáveis de ambiente de exemplo
├── .gitignore               # Arquivos ignorados pelo Git
│
├── server/                  # Backend Node.js + Express + TypeScript
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── prisma/
│   │   ├── schema.prisma    # Definição do banco de dados
│   │   ├── migrations/      # Migrations geradas pelo Prisma
│   │   └── seed.ts          # Dados iniciais (seed)
│   ├── src/
│   │   ├── index.ts         # Entry point
│   │   ├── app.ts           # Configuração do Express
│   │   ├── config/          # env, constants, prisma client
│   │   │   ├── env.ts
│   │   │   └── prisma.ts
│   │   ├── middleware/      # auth, tenant, error handler, validation
│   │   │   ├── auth.middleware.ts
│   │   │   ├── tenant.middleware.ts
│   │   │   ├── error.middleware.ts
│   │   │   └── validate.middleware.ts
│   │   ├── routes/          # Definição de rotas
│   │   │   ├── index.ts
│   │   │   ├── auth.routes.ts
│   │   │   ├── health.routes.ts
│   │   │   └── ...
│   │   ├── controllers/     # Handlers HTTP
│   │   │   ├── auth.controller.ts
│   │   │   └── ...
│   │   ├── services/        # Lógica de negócio
│   │   │   ├── auth.service.ts
│   │   │   └── ...
│   │   ├── repositories/    # Acesso a dados via Prisma
│   │   ├── validators/      # Schemas Zod
│   │   │   ├── auth.validator.ts
│   │   │   └── ...
│   │   ├── utils/           # Helpers, JWT, hash, pagination
│   │   │   ├── jwt.ts
│   │   │   ├── hash.ts
│   │   │   └── pagination.ts
│   │   └── types/           # Interfaces e tipos compartilhados
│   │       └── index.ts
│   └── tests/               # Testes do backend
│       └── setup.ts
│
└── client/                  # Frontend React + TypeScript + Vite
    ├── package.json
    ├── tsconfig.json
    ├── tsconfig.node.json
    ├── vite.config.ts
    ├── index.html
    ├── .env.example
    ├── src/
    │   ├── main.tsx         # Entry point
    │   ├── App.tsx          # Componente raiz
    │   ├── api/             # Cliente HTTP (Axios)
    │   │   └── client.ts
    │   ├── components/      # Componentes reutilizáveis
    │   │   ├── ui/          # Botões, inputs, cards, etc.
    │   │   └── ...
    │   ├── pages/           # Páginas da aplicação
    │   │   ├── Home/
    │   │   ├── Login/
    │   │   └── ...
    │   ├── layouts/         # Layouts de página
    │   │   ├── MainLayout.tsx
    │   │   └── AuthLayout.tsx
    │   ├── hooks/           # Custom hooks
    │   ├── contexts/        # React Contexts
    │   │   ├── AuthContext.tsx
    │   │   └── TenantContext.tsx
    │   ├── utils/           # Helpers e formatters
    │   └── types/           # Tipos TypeScript
    └── tests/               # Testes do frontend
```

---

## 3. Fluxo de Autenticação

```
1. POST /api/auth/login { email, password }
2. Valida credenciais contra bcrypt hash
3. Gera access_token (JWT, 15 min) + refresh_token (opaco, 7 dias)
4. Cliente armazena tokens (httpOnly cookie ou localStorage)
5. Toda requisição autenticada inclui Header: Authorization: Bearer <access_token>
6. Middleware auth verifica JWT, extrai user_id + tenant_id
7. Se expirado, POST /api/auth/refresh { refresh_token } → novo par de tokens
8. Logout: invalida refresh_token no banco
```

---

## 4. Isolamento Multi-Tenant

- Toda tabela de negócio possui coluna `tenant_id` (FK → tenants.id).
- Middleware `tenant.middleware.ts` extrai `tenant_id` do token JWT.
- Prisma middleware (`prisma.$use`) injeta automaticamente `WHERE tenant_id = ?` em todas as queries de leitura/escrita para tabelas multi-tenant.
- Super admin pode definir `tenant_id` explicitamente (bypass do middleware).

---

## 5. RBAC (Role-Based Access Control)

| Perfil        | Acesso                                     |
| ------------- | ------------------------------------------ |
| super_admin   | Acesso total cross-tenant                  |
| admin         | Gerencia tenant, usuários, relatórios      |
| manager       | Gerencia clientes, equipamentos, inspeções |
| technician    | Executa inspeções, consulta equipamentos   |
| client        | Portal do cliente: consulta seus laudos    |

- Permissões verificadas via middleware `authorize(...roles)`.
- Cada rota declara os perfis permitidos.

---

## 6. Decisões Técnicas

### Soft Delete
Todas as tabelas de negócio incluem `deleted_at TIMESTAMPTZ`. Queries sempre incluem `WHERE deleted_at IS NULL`, exceto quando explicitamente solicitado (admin/auditoria).

### Paginação
Cursor-based para performance. Parâmetros: `cursor`, `limit` (default 20, max 100). Resposta inclui `nextCursor` e `total`.

### Upload de Arquivos
- Multer para recepção dos arquivos.
- Armazenamento local em `server/uploads/<tenant_id>/<entity>/` na Fase 3.
- Migração para S3/MinIO na Fase 5.

### Rate Limiting
- `express-rate-limit` com 100 req/min por IP.
- Rotas de auth: 5 req/min para login (anti brute-force).

---

## 7. Comandos de Setup

```bash
# Inicializar banco de dados
cd server
npx prisma migrate dev --name init
npx prisma db seed

# Desenvolvimento
cd server && npm run dev     # Backend na porta 3001
cd client && npm run dev     # Frontend na porta 5173

# Testes
cd server && npm run test
cd client && npm run test

# Lint
cd server && npm run lint
cd client && npm run lint

# Build
cd server && npm run build
cd client && npm run build
```