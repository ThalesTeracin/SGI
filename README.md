# SGI — Sistema de Gestão de Inspeções

[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20.x%20LTS-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.x-61DAFB.svg)](https://react.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748.svg)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC.svg)](https://tailwindcss.com/)

**SaaS Multi-Tenant** para gestão de inspeções técnicas de equipamentos industriais (caldeiras, vasos de pressão, tubulações, compressores, etc.).

---

## Funcionalidades

- **Multi-tenant**: isolamento completo de dados entre empresas
- **Autenticação segura**: JWT com access token + refresh token rotativo
- **Cadastros**: clientes (PF/PJ), unidades, equipamentos com QR code
- **Inspeções**: checklist dinâmico, medições, irregularidades, parecer técnico
- **Laudos PDF**: geração automática de relatórios no navegador
- **Dashboard**: gráficos e indicadores em tempo real
- **Portal do cliente**: área logada para clientes visualizarem seus equipamentos
- **Pagamentos**: integração com Stripe (planos Gratuito, Profissional e Enterprise)
- **Dark mode**: tema escuro persistido no navegador
- **Landing page**: site institucional com blog, preços e formulário de cadastro público

---

## Download Rápido (Windows)

Baixe o executável standalone para testar localmente sem instalar nada:

1. Acesse a [página de Releases](https://github.com/ThalesTeracin/SGI/releases)
2. Baixe o arquivo `SGI-v0.1.0.zip`
3. Extraia e execute `sgi.exe`
4. Acesse: **http://localhost:3001**

**Login demo:**
- E-mail: `admin1@inspetech.local`
- Senha: `Senha@123`

---

## Pré-requisitos (Desenvolvimento)

- **Node.js** 20.x LTS ou superior
- **npm** 10.x ou superior

---

## Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/ThalesTeracin/SGI.git
cd SGI

# 2. Backend
cd server
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed

# 3. Frontend (app logado)
cd ../client
npm install
cp .env.example .env

# 4. Landing page (opcional)
cd ../landing
npm install
cp .env.example .env
```

---

## Executar em Desenvolvimento

```bash
# Terminal 1 — Backend (porta 3001)
cd server && npm run dev

# Terminal 2 — App (porta 5173)
cd client && npm run dev

# Terminal 3 — Landing (porta 5174, opcional)
cd landing && npm run dev
```

Acesse: http://localhost:5173

---

## Comandos

### Backend (`server/`)

| Comando                   | Descrição                         |
| ------------------------- | --------------------------------- |
| `npm run dev`             | Inicia servidor em dev (tsx watch) |
| `npm run build`           | Compila TypeScript                |
| `npm run start`           | Inicia em produção                |
| `npm run lint`            | ESLint                            |
| `npm run test`            | Vitest (88 testes)                |
| `npm run db:generate`     | Gera cliente Prisma               |
| `npm run db:migrate`      | Executa migrations                |
| `npm run db:seed`         | Popula banco com dados demo       |
| `npm run db:studio`       | Prisma Studio GUI                 |
| `npm run stripe:setup`    | Cria produtos/prices no Stripe    |
| `npm run build:standalone`| Gera `sgi.exe` para Windows       |

### Frontend (`client/`)

| Comando            | Descrição               |
| ------------------ | ----------------------- |
| `npm run dev`      | Inicia Vite dev server  |
| `npm run build`    | Build de produção       |
| `npm run preview`  | Preview do build        |
| `npm run lint`     | ESLint                  |
| `npm run test`     | Vitest (11 testes)      |

### Landing (`landing/`)

| Comando            | Descrição               |
| ------------------ | ----------------------- |
| `npm run dev`      | Inicia Vite dev server  |
| `npm run build`    | Build de produção       |
| `npm run preview`  | Preview do build        |

---

## API Endpoints

| Método | Rota                    | Descrição                | Auth     |
| ------ | ----------------------- | ------------------------ | -------- |
| GET    | `/api/health`           | Health check             | Pública  |
| POST   | `/api/auth/login`       | Login                    | Pública  |
| POST   | `/api/auth/refresh`     | Renovar access token     | Pública  |
| POST   | `/api/public/signup`    | Cadastro público         | Pública  |
| GET    | `/api/public/plans`     | Lista planos             | Pública  |
| GET    | `/api/dashboard`        | Dados do dashboard       | Auth     |
| GET    | `/api/clients`          | Lista clientes           | Auth     |
| POST   | `/api/clients`          | Cria cliente             | Auth     |
| GET    | `/api/equipments`       | Lista equipamentos       | Auth     |
| POST   | `/api/equipments`       | Cria equipamento         | Auth     |
| GET    | `/api/inspections`      | Lista inspeções          | Auth     |
| POST   | `/api/inspections`      | Cria inspeção            | Auth     |
| GET    | `/api/billing/plans`    | Planos da assinatura     | Auth     |
| GET    | `/api/portal`           | Portal do cliente        | Auth     |

Ver [AGENTS.md](./AGENTS.md) para a lista completa de endpoints.

---

## Stack Tecnológica

| Camada      | Tecnologia                       |
| ----------- | -------------------------------- |
| Frontend    | React 18 + TypeScript + Vite 5   |
| Backend     | Node.js + Express + TypeScript   |
| Banco       | SQLite (dev) / PostgreSQL (prod) |
| ORM         | Prisma 6                         |
| Validação   | Zod 3                            |
| Auth        | JWT + bcryptjs                   |
| Testes      | Vitest 3                         |
| CSS         | Tailwind CSS 3.4                 |
| Pagamentos  | Stripe                           |
| Deploy      | Docker Compose + Traefik + Let's Encrypt |

---

## Arquitetura

- **DEC-001**: Monorepo simples (`client/` e `server/`)
- **DEC-003**: PostgreSQL com schema compartilhado (isolamento por `tenant_id`)
- **DEC-007**: Tailwind CSS 3.4 (class-based dark mode)
- **DEC-011**: Dark mode via classe `dark` no `<html>`
- **DEC-017**: Landing page separada do app (projeto `landing/`)
- **DEC-019**: Deploy com Docker Compose
- **DEC-023**: Executável standalone Windows via Node.js SEA

Ver **[AGENTS.md](./AGENTS.md)** para o log completo de decisões de arquitetura.

---

## Licença

Proprietária. Todos os direitos reservados.

---

## Contato

**Thales Teracin** — [GitHub](https://github.com/ThalesTeracin)
