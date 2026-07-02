# REQUIREMENTS.md — Sistema de Gestão de Inspeções (SGI)

## 1. Visão Geral

Sistema SaaS multi-tenant para gestão de inspeções técnicas de equipamentos.
Empresas (tenants) gerenciam seus próprios clientes, equipamentos, inspeções e
pagamentos de forma isolada. Inclui portal do cliente para consulta de laudos.

---

## 2. Funcionalidades por Módulo

### 2.1 Autenticação e Multi-Tenant (Fase 2)

| ID      | Funcionalidade              | Descrição                                                                |
| ------- | --------------------------- | ------------------------------------------------------------------------ |
| AUTH-01 | Registro de empresas        | Cadastro de tenant com dados da empresa, plano e status                  |
| AUTH-02 | Login / Logout              | Autenticação por e-mail e senha com JWT (access + refresh tokens)        |
| AUTH-03 | Recuperação de senha        | Envio de token por e-mail para redefinição de senha                      |
| AUTH-04 | Alteração de senha          | Usuário autenticado pode alterar sua senha                                |
| AUTH-05 | Sessão segura               | Tokens com expiração configurável, refresh token rotativo                |
| AUTH-06 | Perfis e permissões         | RBAC: super_admin, admin, manager, technician, client                    |
| AUTH-07 | Isolamento de dados         | Toda query escopada por tenant_id                                        |
| AUTH-08 | Super administrador         | Acesso cross-tenant para suporte e administração global                  |
| AUTH-09 | Logs de auditoria           | Registro de ações críticas (login, crud, acessos) com IP e timestamp     |

### 2.2 Cadastros (Fase 3)

| ID      | Funcionalidade              | Descrição                                                                |
| ------- | --------------------------- | ------------------------------------------------------------------------ |
| CAD-01  | Cliente pessoa física       | Nome, CPF, RG, data nascimento, contatos, endereços, status              |
| CAD-02  | Cliente pessoa jurídica     | Razão social, nome fantasia, CNPJ, IE, contatos, endereços, status       |
| CAD-03  | Contatos                    | Telefones e e-mails múltiplos por cliente, com tipos e principal         |
| CAD-04  | Endereços                   | Múltiplos endereços por cliente, com CEP, logradouro, tipo               |
| CAD-05  | Unidades e locais           | Unidades da empresa cliente com endereço, responsável, status            |
| CAD-06  | Fabricantes                 | Cadastro de fabricantes de equipamentos com nome e site                  |
| CAD-07  | Modelos de equipamento      | Modelo vinculado a fabricante, com nome, tipo, dados técnicos            |
| CAD-08  | Equipamentos                | Número de série, tag, modelo, unidade, local, dados técnicos, fotos      |
| CAD-09  | Fotografias                 | Upload de múltiplas fotos por equipamento com legenda e ordenação        |
| CAD-10  | Documentos                  | Upload de manuais, certificados e laudos vinculados a equipamentos        |
| CAD-11  | Busca e filtros             | Busca textual e filtros combinados em todas as listagens                 |
| CAD-12  | Paginação                   | Paginação server-side com tamanho configurável                           |
| CAD-13  | Edição                      | Edição completa de todos os registros com validação                      |
| CAD-14  | Exclusão lógica             | Soft delete com campo deleted_at em todos os registros                   |
| CAD-15  | Histórico                   | Registro de alterações (antes/depois) em entidades principais            |

### 2.3 Inspeções (Fase 4)

| ID      | Funcionalidade              | Descrição                                                                |
| ------- | --------------------------- | ------------------------------------------------------------------------ |
| INS-01  | Checklist de inspeção       | Templates de checklist por tipo de equipamento                           |
| INS-02  | Agendamento                 | Agendamento de inspeção com data, técnico, equipamento e local           |
| INS-03  | Execução de inspeção        | Preenchimento do checklist em campo (mobile-first)                       |
| INS-04  | Laudo técnico               | Geração de laudo em PDF com fotos, observações e resultado               |
| INS-05  | Assinatura digital          | Captura de assinatura do responsável no laudo                            |
| INS-06  | QR Code                     | QR Code no equipamento para acesso rápido ao histórico                   |
| INS-07  | Vencimento e recorrência    | Controle de vencimento da inspeção e agendamento automático              |
| INS-08  | Portal do cliente           | Cliente acessa seus laudos e histórico de inspeções                      |

### 2.4 Pagamentos (Fase 5)

| ID      | Funcionalidade              | Descrição                                                                |
| ------- | --------------------------- | ------------------------------------------------------------------------ |
| PAG-01  | Planos                      | Definição de planos com preço, limites e features                        |
| PAG-02  | Assinatura                  | Contratação de plano por tenant com período                              |
| PAG-03  | Faturamento                 | Geração de faturas recorrentes                                           |
| PAG-04  | Gateway de pagamento        | Integração com Stripe/PagSeguro/Mercado Pago                             |
| PAG-05  | Histórico de pagamentos     | Registro de todas as transações                                          |
| PAG-06  | Notificações                | E-mail de cobrança, confirmação e inadimplência                          |

---

## 3. Requisitos Não Funcionais

| ID    | Requisito          | Descrição                                              |
| ----- | ------------------ | ------------------------------------------------------ |
| NF-01 | Segurança          | HTTPS, bcrypt, JWT, CORS, Helmet, rate limiting        |
| NF-02 | Performance        | Paginação server-side, lazy loading de imagens         |
| NF-03 | Disponibilidade    | Health check endpoint, graceful shutdown               |
| NF-04 | Escalabilidade     | Stateless backend, pronto para horizontal scaling      |
| NF-05 | Validação          | Validação no frontend e backend (Zod)                  |
| NF-06 | Logging            | Logs estruturados com níveis (error, warn, info)       |
| NF-07 | Testes             | Testes unitários e de integração com cobertura mínima  |
| NF-08 | Documentação       | README com setup, API docs, decisions log              |

---

## 4. Regras de Negócio

- Todo dado pertence a um tenant (empresa) e é isolado.
- Super admin pode visualizar qualquer tenant.
- CPF e CNPJ são validados (formato e dígitos verificadores).
- Exclusão é sempre lógica (soft delete), nunca física.
- Auditoria registra: quem, o quê, quando, IP, antes/depois.
- Senhas têm mínimo de 8 caracteres com complexidade.
- Tokens expiram em 15 min (access) e 7 dias (refresh).
- Upload de arquivos limitado a 10 MB por arquivo.
- Formatos de imagem aceitos: JPG, PNG, WebP.
- Formatos de documento aceitos: PDF, DOCX, XLSX.

---

## 5. Tecnologias Definidas

| Camada       | Tecnologia                          |
| ------------ | ----------------------------------- |
| Frontend     | React 18, TypeScript, Vite          |
| Backend      | Node.js, Express, TypeScript        |
| Banco        | PostgreSQL                          |
| ORM          | Prisma                              |
| Validação    | Zod                                 |
| Autenticação | JWT (access + refresh), bcrypt      |
| Testes       | Vitest                              |
| Lint/Format  | ESLint, Prettier                    |
| UI           | Tailwind CSS                        |
| HTTP Client  | Axios                               |
| Estado       | React Context + hooks               |