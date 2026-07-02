# SGI — Sistema de Gestão de Inspeções

SaaS multi-tenant para gestão de inspeções técnicas de equipamentos.

## Pré-requisitos

- Node.js 20.x LTS
- npm 10.x

## Instalação

```bash
# 1. Clonar o repositório
git clone <repo-url>
cd Saas

# 2. Instalar dependências do backend
cd server
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed

# 3. Instalar dependências do frontend
cd ../client
npm install
cp .env.example .env
```

## Executar em Desenvolvimento

```bash
# Terminal 1 — Backend (porta 3001)
cd server
npm run dev

# Terminal 2 — Frontend (porta 5173)
cd client
npm run dev
```

## Comandos

### Backend (`server/`)
| Comando                 | Descrição                      |
| ----------------------- | ------------------------------ |
| `npm run dev`           | Inicia servidor em dev         |
| `npm run build`         | Compila TypeScript              |
| `npm run start`         | Inicia em produção              |
| `npm run lint`          | ESLint                         |
| `npm run test`          | Vitest                         |
| `npm run db:generate`   | Gera cliente Prisma            |
| `npm run db:migrate`    | Executa migrations              |
| `npm run db:seed`       | Popula banco com dados iniciais |

### Frontend (`client/`)
| Comando       | Descrição               |
| ------------- | ----------------------- |
| `npm run dev` | Inicia Vite dev server  |
| `npm run build` | Build de produção     |
| `npm run preview` | Preview do build     |
| `npm run lint` | ESLint                 |
| `npm run test` | Vitest                 |

## API Endpoints

| Método | Rota            | Descrição         |
| ------ | --------------- | ----------------- |
| GET    | /api/health     | Health check      |

## Arquitetura

Ver [ARCHITECTURE.md](./ARCHITECTURE.md) para detalhes completos.

## Decisões

Ver [AGENTS.md](./AGENTS.md) para o log de decisões de arquitetura.

## Roadmap

Ver [ROADMAP.md](./ROADMAP.md) para as fases de desenvolvimento.