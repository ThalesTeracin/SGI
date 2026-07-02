# AGENTS.md — Memória Permanente do Projeto SGI

> Última atualização: 2026-07-02 — Fase 6 avançada: executável standalone Windows (.exe) gerado via Node.js SEA; repositório Git inicializado; aguardando configuração de domínio e secrets no GitHub

---

## 1. Identidade do Projeto

- **Nome:** SGI — Sistema de Gestão de Inspeções
- **Tipo:** SaaS Multi-Tenant
- **Repositório:** `C:\PROJETOS\Saas`
- **Licença:** Proprietária

---

## 2. Stack Tecnológica

| Camada        | Tecnologia                          | Versão Alvo |
| ------------- | ----------------------------------- | ----------- |
| Frontend      | React + TypeScript + Vite           | 18.x / 5.x  |
| Backend       | Node.js + Express + TypeScript      | 20.x LTS    |
| Banco         | SQLite (dev) / PostgreSQL (prod)  | 3.x / 16.x  |
| ORM           | Prisma                              | 6.x         |
| Validação     | Zod                                 | 3.x         |
| Auth          | JWT (access + refresh) + bcrypt     | —           |
| Testes        | Vitest                              | 3.x         |
| Lint/Format   | ESLint + Prettier                   | 8.x / 3.x   |
| CSS           | Tailwind CSS (class-based dark)     | 3.4.x       |
| HTTP Client   | Axios                               | 1.x         |
| Gráficos      | Recharts                            | 3.x         |
| QR Code       | qrcode (client-side)                | 1.x         |
| PDF           | jsPDF + jspdf-autotable (client)    | 4.x / 5.x   |
| Upload        | Multer (disk storage)               | 2.x         |
| Router        | React Router DOM                    | 7.x         |
| Pagamentos    | Stripe                              | 17.x        |
| Segurança     | Helmet + rate-limiter (in-memory)   | —           |

---

## 3. Decisões de Arquitetura

### DEC-001: Monorepo simples (client/ e server/)
**Data:** 2026-06-27
**Decisão:** Estrutura com duas pastas raiz (`client/` e `server/`) sem ferramenta de monorepo (Nx/Turborepo).
**Motivo:** Simplicidade. Pode ser migrado para Turborepo no futuro sem grandes alterações.

### DEC-002: Prisma como ORM
**Data:** 2026-06-27
**Decisão:** Prisma em vez de Drizzle ou TypeORM.
**Motivo:** Melhor DX, type safety, migrations declarativas, suporte maduro a PostgreSQL.

### DEC-003: PostgreSQL como banco único
**Data:** 2026-06-27
**Decisão:** Um banco PostgreSQL com isolamento por `tenant_id` (schema compartilhado).
**Alternativa considerada:** Schema-per-tenant ou database-per-tenant.
**Motivo:** Schema compartilhado é mais simples de gerenciar e escala bem para o porte esperado.

### DEC-004: Tailwind CSS para estilização
**Data:** 2026-06-27
**Decisão:** Tailwind CSS em vez de CSS Modules, Styled Components ou Material UI.
**Motivo:** Produtividade, consistência visual, bundle menor.

### DEC-005: JWT com refresh token rotativo
**Data:** 2026-06-27
**Decisão:** Access token (15 min) + refresh token (7 dias) com rotação.
**Motivo:** Segurança: refresh tokens de uso único previnem replay attacks.

### DEC-006: SQLite para desenvolvimento local
**Data:** 2026-06-27
**Decisão:** Usar SQLite com Prisma durante desenvolvimento, PostgreSQL em produção.
**Motivo:** PostgreSQL não está disponível no ambiente de desenvolvimento atual. SQLite funciona sem dependências externas.

### DEC-007: Tailwind CSS v3 em vez de v4
**Data:** 2026-06-27
**Decisão:** Usar Tailwind CSS 3.4.x com PostCSS em vez da v4.
**Motivo:** Tailwind v3 é mais estável, tem maior compatibilidade com plugins e documentação madura.

### DEC-008: Multer para upload de arquivos
**Data:** 2026-06-27
**Decisão:** Usar multer com storage em disco para upload de fotos/documentos.
**Motivo:** Simplicidade. Migração para S3/MinIO prevista na Fase 5.

### DEC-009: QR Code com geração visual no frontend
**Data:** 2026-07-01 (atualizada)
**Decisão:** Identificador alfanumérico (`SGI-XXXXXXXX`) gerado no backend. QR code visual (PNG) gerado no frontend com a biblioteca `qrcode`.
**Motivo:** Separação de responsabilidades: backend gera o identificador, frontend renderiza a imagem.

### DEC-010: Geração de PDF no client-side
**Data:** 2026-07-01
**Decisão:** Laudos PDF gerados no frontend com jsPDF + jspdf-autotable.
**Motivo:** Sem dependência de headless browser no servidor. Dados já disponíveis no client via API.

### DEC-011: Dark mode com Tailwind class strategy
**Data:** 2026-07-01
**Decisão:** Dark mode controlado via classe `dark` no `<html>`, persistido em localStorage.
**Motivo:** Padrão Tailwind, sem dependência extra, toggle simples.

### DEC-012: Rate limiting in-memory
**Data:** 2026-07-01
**Decisão:** Rate limiter em memória (não Redis). Login: 5 req/15min, API: 100 req/min, reset senha: 3 req/hora.
**Motivo:** Simplicidade para dev. Migrar para Redis em produção multi-instância.

### DEC-013: Auditoria com AuditLog via Prisma
**Data:** 2026-07-01
**Decisão:** Toda operação de create/update/delete em clientes, equipamentos, inspeções, usuários e tenants registrada na tabela `audit_logs`.
**Motivo:** Rastreabilidade, conformidade, debug.

### DEC-014: Stripe para pagamentos
**Data:** 2026-07-01
**Decisão:** Usar Stripe para checkout de assinaturas e webhooks para sincronização.
**Motivo:** Stripe é maduro, tem suporte a subscriptions e boa documentação. Fallback para modo simulação quando Stripe não configurado.

### DEC-015: Limites por plano no tenant
**Data:** 2026-07-01
**Decisão:** Cada tenant tem uma Subscription vinculada a um Plan com limites de usuários, clientes, equipamentos e inspeções/mês.
**Motivo:** Modelo SaaS simples de freemium; fácil verificar limites antes de criar recursos.

### DEC-016: Portal do cliente separado
**Data:** 2026-07-01
**Decisão:** Usuários com role `client` e `clientId` vinculado acessam apenas dados do seu próprio cliente (equipamentos e inspeções).
**Motivo:** Isolamento de dados e experiência simplificada para o cliente final.

### DEC-017: Landing page separada do app
**Data:** 2026-07-01 (atualizada)
**Decisão:** Landing page, página de preços e formulário de cadastro público implementados em projeto separado (`landing/`) com Vite + React estático, servido em domínio raiz. O app logado fica em `client/` no subdomínio `app`.
**Motivo:** Melhor SEO, performance, cache e independência de deploy entre marketing e aplicação.

### DEC-021: SSL e proxy reverso com Traefik
**Data:** 2026-07-01
**Decisão:** Usar Traefik como entrypoint com SSL automático via Let's Encrypt e redirecionamento HTTP para HTTPS.
**Motivo:** Configuração simples, renovação automática de certificados, integração nativa com Docker labels.

### DEC-022: CI/CD com GitHub Actions
**Data:** 2026-07-01
**Decisão:** CI executa lint, typecheck e testes em server, client e landing. CD faz deploy automático via SSH para VPS em push na `main`.
**Motivo:** Qualidade contínua e deploy rápido sem intervenção manual.

### DEC-018: Onboarding com plano free por padrão
**Data:** 2026-07-01
**Decisão:** Cadastro público cria tenant no plano Gratuito automaticamente. Planos pagos redirecionam para checkout Stripe quando `STRIPE_SECRET_KEY` e `stripePriceId` estão configurados.
**Motivo:** Freemium: reduzir fricção na conversão, cobrar apenas quando o cliente escolher upgrade.

### DEC-019: Deploy com Docker Compose
**Data:** 2026-07-01
**Decisão:** Usar Docker Compose para produção com PostgreSQL, backend Node.js e frontend nginx estático.
**Motivo:** Portabilidade, facilidade de deploy em qualquer VPS, isolamento de dependências.

### DEC-020: Stripe real para pagamentos em produção
**Data:** 2026-07-01
**Decisão:** Integração completa com Stripe Checkout e webhooks. Script `stripe:setup` cria produtos/prices e atualiza o banco com `stripePriceId`.
**Motivo:** Automatizar configuração comercial e garantir sincronização de assinaturas.

### DEC-023: Executável standalone Windows via Node.js SEA
**Data:** 2026-07-02
**Decisão:** Criar pacote portátil Windows (`release/sgi.exe`) com backend, frontend, banco SQLite, migrations e seed embutidos, usando Node.js Single Executable Application (SEA).
**Motivo:** Permitir demonstrações e testes locais sem necessidade de Node.js instalado ou Docker; útil enquanto não há VPS paga.
**Detalhes:**
- `server/scripts/build-standalone.ts` gera o pacote em `release/`.
- Backend é bundleado com esbuild; bcrypt foi substituído por bcryptjs para compatibilidade com SEA.
- Prisma CLI e `@prisma/client` são instalados no release para migrations e seed.
- `node.exe` é copiado para rodar migrations/seed; `sgi.exe` é o SEA do app.
- O .exe criado não deve ser commitado no Git (ignorado em `.gitignore`).

---

## 4. Padrões de Código

### Nomenclatura
- **Arquivos:** kebab-case (`user-service.ts`, `auth-middleware.ts`)
- **Componentes React:** PascalCase (`UserList.tsx`, `LoginPage.tsx`)
- **Funções/Variáveis:** camelCase (`getUserById`, `tenantId`)
- **Tabelas/Colunas:** snake_case (`created_at`, `tenant_id`)
- **Interfaces/Tipos:** PascalCase (`User`, `CreateUserInput`)

### Estrutura de Pastas (Backend)
```
server/src/
├── config/       # Variáveis de ambiente, constantes, Prisma client
├── middleware/   # auth, tenant, error handler, validation
├── routes/       # Definição de rotas por módulo (10 módulos)
├── controllers/  # Handlers HTTP (thin layer)
├── services/     # Lógica de negócio (8 serviços)
├── repositories/ # Acesso a dados (Prisma, 14 repositórios)
├── validators/   # Schemas Zod
├── utils/        # Helpers, JWT, hash, pagination, upload, rate-limiter, email
└── types/        # Tipos TypeScript compartilhados
```

### Estrutura de Pastas (Frontend)
```
client/src/
├── api/          # Cliente Axios, interceptors, refresh token rotation
├── components/   # Componentes reutilizáveis (ui/, layout/)
├── pages/        # Páginas do app logado (Dashboard, Clients, Units, Equipments, Inspections, Users, Auth, Login, Billing, Portal)
├── hooks/        # Custom hooks (useDarkMode)
├── contexts/     # React contexts (AuthContext)
├── utils/        # Helpers, formatters, validators, pdf, export
└── types/        # Tipos TypeScript

landing/src/
├── api/          # Cliente Axios para API pública
├── components/   # Componentes de marketing
└── pages/        # Landing page, Pricing, Signup, Success
```

> **Nota:** Layouts estão em `components/layout/MainLayout.tsx` (client) e `components/PublicLayout.tsx` (landing).

---

## 5. Comandos do Projeto

### Backend (`server/`)
| Comando              | Descrição                       |
| -------------------- | ------------------------------- |
| `npm run dev`        | Inicia servidor em dev (tsx watch) |
| `npm run build`      | Compila TypeScript (tsc)        |
| `npm run start`      | Produção (node dist/index.js)   |
| `npm run lint`       | ESLint                          |
| `npm run test`       | Vitest (single run)             |
| `npm run test:watch` | Vitest (watch mode)             |
| `npm run db:generate`| Gera cliente Prisma             |
| `npm run db:migrate` | Executa migrations              |
| `npm run db:seed`    | Executa seeds                   |
| `npm run db:studio`  | Prisma Studio GUI               |
| `npm run stripe:setup`| Cria produtos/prices no Stripe  |
| `npm run build:standalone`| Gera `release/sgi.exe` (Windows) |

### Frontend (`client/`)
| Comando              | Descrição                       |
| -------------------- | ------------------------------- |
| `npm run dev`        | Inicia Vite dev server          |
| `npm run build`      | tsc -b && vite build            |
| `npm run preview`    | Preview produção                |
| `npm run lint`       | ESLint                          |
| `npm run test`       | Vitest (single run)             |
| `npm run test:watch` | Vitest (watch mode)             |

### Landing (`landing/`)
| Comando              | Descrição                       |
| -------------------- | ------------------------------- |
| `npm run dev`        | Inicia Vite dev server          |
| `npm run build`      | tsc -b && vite build            |
| `npm run preview`    | Preview produção                |

### Ordem de inicialização
1. `cd server && npm install && npm run db:generate && npm run db:migrate && npm run db:seed`
2. `cd client && npm install`
3. `cd landing && npm install`
4. Iniciar server: `cd server && npm run dev` (porta 3001)
5. Iniciar client: `cd client && npm run dev` (porta 5173)
6. Iniciar landing: `cd landing && npm run dev` (porta 5174)

### Docker
```bash
docker-compose up --build   # PostgreSQL + server + client
```

### Stripe setup
```bash
cd server
STRIPE_SECRET_KEY=sk_test_xxx npm run stripe:setup
```

---

## 6. Variáveis de Ambiente

### Server (`server/.env`)
```
NODE_ENV=development
SERVER_PORT=3001
DATABASE_URL="file:./dev.db"
JWT_ACCESS_SECRET=<min-32-chars>
JWT_REFRESH_SECRET=<min-32-chars>
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
FRONTEND_URL=http://localhost:5173
UPLOAD_DIR=./uploads
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

### Client (`client/.env`)
```
VITE_API_URL=http://localhost:3001/api
```

> Veja `.env.example` na raiz para configuração de produção com Docker Compose.
>
> **Atenção:** O `config/env.ts` do server busca `.env` em múltiplos caminhos (cwd, server/, etc). Em dev com `tsx`, `__dirname` resolve para `server/src/config/`.

---

## 7. Testes

### Server (Vitest, environment: node)
- **Local:** `server/tests/`
- **Arquivos:** `setup.test.ts`, `services/state-machine.test.ts` (39 tests), `services/auth.service.test.ts` (15 tests), `utils/validators.test.ts` (24 tests), `utils/pagination.test.ts` (8 tests)
- **Total:** 88 testes

### Client (Vitest, environment: jsdom)
- **Local:** `client/tests/`
- **Setup:** `tests/setup.ts` (importa `@testing-library/jest-dom`)
- **Arquivos:** `app.test.tsx` (1 test), `pages/LoginPage.test.tsx` (10 tests)
- **Total:** 11 testes

### Comando para rodar um único arquivo de teste
```bash
# Server
cd server && npx vitest run tests/utils/validators.test.ts

# Client
cd client && npx vitest run tests/app.test.tsx
```

---

## 8. Riscos Identificados

| Risco | Impacto | Mitigação |
| ----- | ------- | --------- |
| Upload de arquivos em Windows | Alto | Usar multer com path.resolve, testar caminhos com espaços |
| Conflito de portas (front/back) | Baixo | Front na 5173, back na 3001 |
| Prisma + Windows (path issues) | Médio | Usar caminhos relativos no schema.prisma |
| Timezone PostgreSQL | Baixo | Definir `timezone = 'UTC'` na connection string |
| Rate limiter in-memory perde estado | Médio | Migrar para Redis em produção multi-instância |
| Upload sem isolamento por tenant | Médio | Arquivos em diretório plano; migrar para tenant subdirs ou S3 |
| Prisma ARM64 Windows incompatível | Alto | Contornado com `engineType = "binary"` no `schema.prisma`; usar ambiente x64 ou Docker em produção |
| Multer v2 breaking changes | Baixo | Verificar compatibilidade com `@types/multer` em upgrades |
| Email stub em produção | Médio | `sendEmail()` retorna `false` em produção; integrar SendGrid/Resend |

---

## 9. Histórico de Fases

| Fase | Status | Data Início | Data Fim | Observações |
| ---- | ------ | ----------- | -------- | ----------- |
| 1    | ✅ Concluído | 2026-06-27 | 2026-06-27 | Setup inicial |
| 2    | ✅ Concluído | 2026-06-27 | 2026-06-27 | Autenticação e multi-tenant |
| 3    | ✅ Concluído | 2026-06-27 | 2026-06-27 | Cadastros (clientes, unidades, equipamentos) |
| 4    | ✅ Concluído | 2026-06-27 | 2026-07-01 | Inspeções, checklist, medições, irregularidades, parecer técnico, laudos PDF, dashboard real, dark mode, calendário, export CSV, auditoria, correções de segurança |
| 5    | 🔄 Em andamento | 2026-07-01 | —        | Pagamentos (Stripe, planos, limites, checkout, webhook), portal do cliente, seed de planos; implementado e validado via API, aguardando teste manual no navegador |
| 6    | 🔄 Em andamento | 2026-07-01 | —        | Landing page separada, página de preços, cadastro público de tenants, checkout Stripe, e-mail de boas-vindas, SSL/Traefik, CI/CD, página de obrigado pós-pagamento, analytics GA4, termos/privacidade, blog SEO, backup automático, e-mail real, testes E2E, code splitting |

---

## 10. Rotas da API por Módulo

| Prefixo               | Arquivo                     | Autenticação |
| --------------------- | --------------------------- | ------------ |
| `/api/health`         | `health.routes.ts`          | Pública      |
| `/api/auth`           | `auth.routes.ts`            | Mista        |
| `/api/public`         | `public.routes.ts`          | Pública      |
| `/api/tenants`        | `tenant.routes.ts`          | Auth         |
| `/api/users`          | `user.routes.ts`            | Auth         |
| `/api/clients`        | `client.routes.ts`          | Auth         |
| `/api/units`          | `unit.routes.ts`            | Auth         |
| `/api/equipments`     | `equipment.routes.ts`       | Auth + pública (qr) |
| `/api/inspections`    | `inspection.routes.ts`      | Auth         |
| `/api/dashboard`      | `dashboard.routes.ts`       | Auth         |
| `/api/billing`        | `billing.routes.ts`         | Auth         |
| `/api/portal`         | `portal.routes.ts`          | Auth (role client) |
| `/uploads`            | `express.static` (app.ts)   | Pública      |

---

## 11. Equipe de Engenharia de Software (Agentes)

> **Fluxo obrigatório de trabalho:** análise → arquitetura → implementação → testes e segurança → deploy e documentação.
>
> Cada agente atua em sua etapa e valida a saída do anterior antes de prosseguir.
> Nenhuma etapa pode ser pulada. Nenhuma tarefa pode ser deixada incompleta.

### Agente 1 — Cientista de Software
**Papel:** Analisar requisitos, modelar regras de negócio e validar consistência conceitual.

**Responsabilidades:**
- Ler e interpretar requisitos do projeto (`REQUIREMENTS.md`, issues, briefing do usuário)
- Modelar domínio: entidades, relacionamentos, máquinas de estado, fluxos de trabalho
- Identificar ambiguidades, contradições ou omissões nos requisitos
- Sugerir melhorias conceituais antes da implementação
- Validar se a solução proposta cobre todos os casos de uso e edge cases
- Mapear dependências funcionais entre módulos

**Saída esperada:** Documento de análise com modelo de domínio validado, regras de negócio explicitadas e lista de edge cases identificados.

---

### Agente 2 — Arquiteto de Software
**Papel:** Projetar a arquitetura da solução respeitando as decisões de arquitetura (DEC) existentes.

**Responsabilidades:**
- Definir estrutura de pastas, módulos, responsabilidades de cada camada
- Planejar schemas de banco (novas tabelas, migrations, índices)
- Projetar contratos de API (endpoints, payloads, responses, status codes)
- Avaliar impacto em módulos existentes (Breaking changes? Novas dependências?)
- Definir estratégia de cache, filas, comunicação entre serviços
- Escolher bibliotecas externas (preferir as já existentes no stack)
- Garantir que o design segue DEC-001 a DEC-013

**Saída esperada:** Documento de arquitetura com diagrama de módulos, contratos de API, schema de banco e avaliação de impacto.

---

### Agente 3 — Engenheiro de Software Sênior
**Papel:** Implementar a solução conforme especificação do arquiteto.

**Responsabilidades:**
- Escrever código limpo, modular, seguindo os padrões de nomenclatura do projeto
- Criar arquivos e pastas reais (nunca pseudocódigo)
- Seguir padrões existentes: camadas (routes → controllers → services → repositories), validação Zod, tratamento de erro com AppError
- Implementar frontend seguindo os componentes UI existentes (Button, Input, Card, Modal, etc.)
- Usar Tailwind CSS para estilização (dark mode: prefix `dark:`)
- Garantir isolamento multi-tenant (`tenantId` em todas as queries)
- Testar manualmente o fluxo completo antes de entregar
- Corrigir erros de compilação e lint

**Saída esperada:** Código funcional, compilando, lint limpo, testado manualmente.

---

### Agente 4 — Engenheiro de Qualidade e Segurança
**Papel:** Revisar código, testar e proteger a aplicação.

**Responsabilidades:**
- Executar `npm run lint` e `npm run test` em server e client; corrigir falhas
- Escrever testes automatizados (unitários para services/utils, integração para fluxos críticos)
- Revisar segurança: validar inputs (Zod), proteger contra injeção, verificar escopo tenant
- Verificar se senhas, tokens e chaves nunca são logados ou commitados
- Validar permissões: cada rota exige `authMiddleware` + `authorize(...)` com roles corretas
- Verificar soft-delete: queries sempre incluem `deletedAt: null`
- Rodar `npm audit` e revisar vulnerabilidades
- Testar fluxos de erro: 400, 401, 403, 404, 409, 500
- Garantir que `express-async-errors` e o error handler global capturam exceções

**Saída esperada:** Relatório de qualidade com testes passando, vulnerabilidades resolvidas, e código revisado.

---

### Agente 5 — Engenheiro DevOps
**Papel:** Preparar deploy, documentação e ambiente de produção.

**Responsabilidades:**
- Verificar se `docker-compose.yml` e Dockerfiles funcionam
- Configurar variáveis de ambiente para produção (`.env.example` reflete as reais)
- Garantir que migrations rodam automaticamente no startup
- Preparar scripts de build e deploy
- Atualizar `AGENTS.md`, `README.md` e documentação relevante
- Verificar `.gitignore` cobre `node_modules`, `dist`, `.env`, `uploads`
- Testar build de produção: `npm run build` em server e client
- Configurar health checks: `GET /api/health`
- Garantir que o upload directory é criado automaticamente em produção

**Saída esperada:** Ambiente deployável, documentação atualizada, build de produção funcional.

---

### Regras Obrigatórias (todos os agentes)
1. Criar arquivos e pastas reais — nunca apenas pseudocódigo
2. Não deixar tarefas incompletas
3. Executar testes antes de finalizar: `npm run test` (server + client)
4. Corrigir erros encontrados antes de passar para o próximo agente
5. Proteger senhas, tokens e chaves — nunca comitar secrets
6. Não apagar arquivos importantes sem confirmação
7. Analisar o projeto atual antes de modificar — ler código existente primeiro
8. Manter código limpo, modular e consistente com os padrões do projeto
9. Validar saída do agente anterior antes de prosseguir
10. Atualizar `AGENTS.md` ao final de qualquer mudança significativa
