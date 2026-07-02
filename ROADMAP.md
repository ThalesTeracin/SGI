# ROADMAP.md — Fases de Desenvolvimento do SGI

## Fase 1 — Setup Inicial

**Status:** Concluído ✅

---

## Fase 2 — Autenticação e Multi-Tenant

**Status:** Concluído ✅

---

## Fase 3 — Cadastros

**Status:** Concluído ✅
**Início:** 2026-06-27
**Fim:** 2026-06-27

### Entregáveis Concluídos

- [x] Model Prisma: clients, units, equipment, categories, photos, documents
- [x] CRUD completo clientes PF (CPF, RG, contato, endereco, etc)
- [x] CRUD completo clientes PJ (CNPJ, IE, razao social, etc)
- [x] Validação CPF/CNPJ (algoritmo oficial de dígitos verificadores)
- [x] CPF/CNPJ únicos por tenant (cross-tenant check)
- [x] CRUD unidades / locais vinculados a cliente
- [x] CRUD equipamentos com todos os campos técnicos
- [x] EquipamentoCategoria (8 categorias: Caldeira, Vaso de Pressão, etc)
- [x] Upload de fotos via multer (JPG, PNG, WebP; max 10MB)
- [x] Upload de documentos via multer (PDF, DOC, DOCX, XLS, XLSX; max 10MB)
- [x] Remoção lógica (soft delete) em todas as entidades
- [x] Reativação de registros excluídos
- [x] Geração automática de QR Code único por equipamento
- [x] Página pública de QR Code (sem auth) com dados restritos
- [x] Histórico implícito via audit_logs (createdBy/updatedBy em todas entidades)
- [x] Frontend: listas, formulários, detalhes para todas as entidades
- [x] Frontend: Sidebar com navegação (responsive mobile)
- [x] Frontend: Upload de fotos e documentos na tela do equipamento
- [x] Permissões aplicadas por rota:
    - admin/engineer → CRUD completo clients/equipments
    - technician → read + upload fotos em equipment
    - attendant → CRUD clients/units, read equipment
- [x] Busca textual e filtros (type, status, search)
- [x] Paginação server-side
- [x] Seeds: 10 clientes (5 PF + 5 PJ), 15 unidades, 30 equipamentos
- [x] Validação Zod backend + validação JS frontend (máscaras CPF/CNPJ/telefone)

### Tabelas Criadas

clients, units, equipment, equipment_categories, equipment_photos, equipment_documents

### Rotas Criadas

- `POST /api/clients/pf`, `POST /api/clients/pj`
- `GET /api/clients`, `GET /api/clients/:id`
- `PUT /api/clients/:id/pf`, `PUT /api/clients/:id/pj`
- `DELETE /api/clients/:id`, `PATCH /api/clients/:id/restore`
- `POST /api/units`, `GET /api/units`, `GET /api/units/:id`, `PUT /api/units/:id`, `DELETE /api/units/:id`, `PATCH /api/units/:id/restore`
- `GET /api/equipments/categories`
- `POST /api/equipments`, `GET /api/equipments`, `GET /api/equipments/:id`, `PUT /api/equipments/:id`, `DELETE /api/equipments/:id`, `PATCH /api/equipments/:id/restore`
- `POST /api/equipments/:id/photos`, `DELETE /api/equipments/:id/photos/:photoId`
- `POST /api/equipments/:id/documents`, `DELETE /api/equipments/:id/documents/:docId`
- `GET /api/equipments/qr/:qrCode` — público (sem auth)

### Pendências Conhecidas

- Geração de QR Code visual (atualmente usa apenas string)
- Geração de miniatura (thumbnail) para fotos
- Histórico detalhado de alterações (audit log UI)
- Confirmação visual antes de exclusão (já usa `confirm()` mas não é modal customizado)

---

## Fase 4 — Inspeções

**Status:** Pendente ⬜

---

## Fase 5 — Pagamentos e Portal

**Status:** Pendente ⬜

---

## Legenda

- ⏳ Em execução
- ✅ Concluído
- ⬜ Pendente
- ❌ Cancelado