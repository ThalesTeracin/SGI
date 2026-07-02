-- CreateTable
CREATE TABLE "inspection_types" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "periodicidade_meses" TEXT,
    "has_checklist" BOOLEAN NOT NULL DEFAULT true,
    "has_measurements" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "inspections" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenant_id" TEXT NOT NULL,
    "inspection_type_id" TEXT NOT NULL,
    "inspection_number" TEXT NOT NULL,
    "client_id" TEXT NOT NULL,
    "unit_id" TEXT,
    "equipment_id" TEXT NOT NULL,
    "inspection_date" DATETIME NOT NULL,
    "start_time" TEXT,
    "end_time" TEXT,
    "technician_id" TEXT NOT NULL,
    "engineer_id" TEXT,
    "client_responsible" TEXT,
    "equipment_situation" TEXT,
    "motivo" TEXT,
    "observacoes_iniciais" TEXT,
    "periodicidade" TEXT,
    "next_inspection_date" DATETIME,
    "checklist_template_id" TEXT,
    "checklist_version" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'rascunho',
    "cancellation_reason" TEXT,
    "progress" INTEGER NOT NULL DEFAULT 0,
    "created_by" TEXT,
    "updated_by" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "deleted_at" DATETIME,
    CONSTRAINT "inspections_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inspections_inspection_type_id_fkey" FOREIGN KEY ("inspection_type_id") REFERENCES "inspection_types" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inspections_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inspections_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "units" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "inspections_equipment_id_fkey" FOREIGN KEY ("equipment_id") REFERENCES "equipments" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inspections_technician_id_fkey" FOREIGN KEY ("technician_id") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inspections_engineer_id_fkey" FOREIGN KEY ("engineer_id") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "inspections_checklist_template_id_fkey" FOREIGN KEY ("checklist_template_id") REFERENCES "checklist_templates" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "inspection_status_history" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inspection_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "status_from" TEXT,
    "status_to" TEXT NOT NULL,
    "reason" TEXT,
    "notes" TEXT,
    "changed_by" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "inspection_status_history_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "inspection_reviews" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inspection_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "reviewer_id" TEXT NOT NULL,
    "decision" TEXT NOT NULL,
    "notes" TEXT,
    "pending_items" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "inspection_reviews_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "inspection_reviews_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "checklist_templates" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenant_id" TEXT NOT NULL,
    "inspection_type_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "current_version" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_by" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "checklist_templates_inspection_type_id_fkey" FOREIGN KEY ("inspection_type_id") REFERENCES "inspection_types" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "checklist_versions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "template_id" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "sections" JSONB NOT NULL,
    "is_current" BOOLEAN NOT NULL DEFAULT false,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "checklist_versions_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "checklist_templates" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "inspection_answers" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inspection_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "question_key" TEXT NOT NULL,
    "question_text" TEXT NOT NULL,
    "question_type" TEXT NOT NULL,
    "section_key" TEXT NOT NULL,
    "section_title" TEXT NOT NULL,
    "answer_value" TEXT,
    "answer_numeric" REAL,
    "answer_date" DATETIME,
    "observation" TEXT,
    "not_applicable" BOOLEAN NOT NULL DEFAULT false,
    "generates_nc" BOOLEAN NOT NULL DEFAULT false,
    "is_mandatory" BOOLEAN NOT NULL DEFAULT false,
    "answered_by" TEXT,
    "answered_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "inspection_answers_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "measurements" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inspection_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "value" REAL,
    "unit" TEXT,
    "expected_value" REAL,
    "min_value" REAL,
    "max_value" REAL,
    "instrument" TEXT,
    "instrument_number" TEXT,
    "calibration_date" DATETIME,
    "calibration_valid" DATETIME,
    "result" TEXT,
    "observation" TEXT,
    "answered_by" TEXT,
    "measured_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "measurements_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "irregularities" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inspection_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "origin" TEXT,
    "source_key" TEXT,
    "equipment_id" TEXT,
    "classification" TEXT,
    "criticidade" TEXT,
    "recomendacao" TEXT,
    "prazo" DATETIME,
    "responsavel" TEXT,
    "status" TEXT NOT NULL DEFAULT 'aberta',
    "resolucao_observacao" TEXT,
    "resolved_at" DATETIME,
    "created_by" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "irregularities_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "recommendations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inspection_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "prioridade" TEXT,
    "prazo" DATETIME,
    "responsavel" TEXT,
    "irregularity_id" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pendente',
    "observacoes" TEXT,
    "created_by" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "recommendations_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "inspection_photos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inspection_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "original_name" TEXT NOT NULL,
    "mimetype" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "legenda" TEXT,
    "source_key" TEXT,
    "is_principal" BOOLEAN NOT NULL DEFAULT false,
    "uploaded_by" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "inspection_photos_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "inspection_attachments" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inspection_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "original_name" TEXT NOT NULL,
    "mimetype" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "tipo" TEXT DEFAULT 'outros',
    "descricao" TEXT,
    "uploaded_by" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "inspection_attachments_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "technical_opinions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inspection_id" TEXT NOT NULL,
    "tenant_id" TEXT NOT NULL,
    "summary" TEXT,
    "conclusion" TEXT,
    "final_status" TEXT,
    "recomendacao_geral" TEXT,
    "restricoes" TEXT,
    "prazo_correcao" DATETIME,
    "requires_new_inspection" BOOLEAN NOT NULL DEFAULT false,
    "responsavel" TEXT,
    "registro_profissional" TEXT,
    "parecer_date" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "technical_opinions_inspection_id_fkey" FOREIGN KEY ("inspection_id") REFERENCES "inspections" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "inspection_types_name_key" ON "inspection_types"("name");

-- CreateIndex
CREATE INDEX "inspections_tenant_id_idx" ON "inspections"("tenant_id");

-- CreateIndex
CREATE INDEX "inspections_client_id_idx" ON "inspections"("client_id");

-- CreateIndex
CREATE INDEX "inspections_equipment_id_idx" ON "inspections"("equipment_id");

-- CreateIndex
CREATE INDEX "inspections_status_idx" ON "inspections"("status");

-- CreateIndex
CREATE INDEX "inspections_inspection_date_idx" ON "inspections"("inspection_date");

-- CreateIndex
CREATE INDEX "inspections_technician_id_idx" ON "inspections"("technician_id");

-- CreateIndex
CREATE INDEX "inspections_engineer_id_idx" ON "inspections"("engineer_id");

-- CreateIndex
CREATE UNIQUE INDEX "inspections_tenant_id_inspection_number_key" ON "inspections"("tenant_id", "inspection_number");

-- CreateIndex
CREATE INDEX "inspection_status_history_inspection_id_idx" ON "inspection_status_history"("inspection_id");

-- CreateIndex
CREATE INDEX "inspection_status_history_tenant_id_idx" ON "inspection_status_history"("tenant_id");

-- CreateIndex
CREATE INDEX "inspection_reviews_inspection_id_idx" ON "inspection_reviews"("inspection_id");

-- CreateIndex
CREATE INDEX "inspection_reviews_tenant_id_idx" ON "inspection_reviews"("tenant_id");

-- CreateIndex
CREATE INDEX "checklist_templates_tenant_id_idx" ON "checklist_templates"("tenant_id");

-- CreateIndex
CREATE INDEX "checklist_versions_template_id_idx" ON "checklist_versions"("template_id");

-- CreateIndex
CREATE UNIQUE INDEX "checklist_versions_template_id_version_key" ON "checklist_versions"("template_id", "version");

-- CreateIndex
CREATE INDEX "inspection_answers_inspection_id_idx" ON "inspection_answers"("inspection_id");

-- CreateIndex
CREATE INDEX "inspection_answers_tenant_id_idx" ON "inspection_answers"("tenant_id");

-- CreateIndex
CREATE INDEX "measurements_inspection_id_idx" ON "measurements"("inspection_id");

-- CreateIndex
CREATE INDEX "measurements_tenant_id_idx" ON "measurements"("tenant_id");

-- CreateIndex
CREATE INDEX "irregularities_inspection_id_idx" ON "irregularities"("inspection_id");

-- CreateIndex
CREATE INDEX "irregularities_tenant_id_idx" ON "irregularities"("tenant_id");

-- CreateIndex
CREATE INDEX "irregularities_criticidade_idx" ON "irregularities"("criticidade");

-- CreateIndex
CREATE INDEX "irregularities_status_idx" ON "irregularities"("status");

-- CreateIndex
CREATE INDEX "recommendations_inspection_id_idx" ON "recommendations"("inspection_id");

-- CreateIndex
CREATE INDEX "recommendations_tenant_id_idx" ON "recommendations"("tenant_id");

-- CreateIndex
CREATE INDEX "inspection_photos_inspection_id_idx" ON "inspection_photos"("inspection_id");

-- CreateIndex
CREATE INDEX "inspection_photos_tenant_id_idx" ON "inspection_photos"("tenant_id");

-- CreateIndex
CREATE INDEX "inspection_attachments_inspection_id_idx" ON "inspection_attachments"("inspection_id");

-- CreateIndex
CREATE INDEX "inspection_attachments_tenant_id_idx" ON "inspection_attachments"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "technical_opinions_inspection_id_key" ON "technical_opinions"("inspection_id");
