import { AppError } from "../middleware/error.middleware";
import prisma from "../config/prisma";
import { inspectionRepository } from "../repositories/inspection.repository";
import { measurementRepository } from "../repositories/measurement.repository";
import { irregularityRepository } from "../repositories/irregularity.repository";
import { recommendationRepository } from "../repositories/recommendation.repository";
import { technicalOpinionRepository } from "../repositories/technical-opinion.repository";
import { checklistTemplateRepository } from "../repositories/checklist-template.repository";
import { PaginationParams } from "../utils/pagination";
import { logAudit } from "../services/audit.service";

const VALID_TRANSITIONS: Record<string, string[]> = {
  rascunho: ["em_andamento", "cancelado"],
  em_andamento: ["aguardando_revisao", "rascunho", "cancelado"],
  aguardando_revisao: ["em_revisao", "em_andamento", "cancelado"],
  em_revisao: ["aprovado", "reprovado", "em_andamento", "cancelado"],
  aprovado: ["finalizado"],
  reprovado: ["em_andamento", "cancelado"],
  finalizado: [],
  cancelado: [],
};

export class InspectionService {
  async create(data: any, userId: string) {
    // validate FKs same tenant
    const client = await prisma.client.findFirst({
      where: { id: data.clientId, tenantId: data.tenantId, deletedAt: null },
    });
    if (!client) throw new AppError(404, "Cliente não encontrado", "CLIENT_NOT_FOUND");

    if (data.unitId) {
      const unit = await prisma.unit.findFirst({
        where: { id: data.unitId, tenantId: data.tenantId, deletedAt: null },
      });
      if (!unit || unit.clientId !== data.clientId) {
        throw new AppError(400, "Unidade inválida", "UNIT_INVALID");
      }
    }

    const equipment = await prisma.equipment.findFirst({
      where: { id: data.equipmentId, tenantId: data.tenantId, deletedAt: null },
    });
    if (!equipment || equipment.clientId !== data.clientId) {
      throw new AppError(400, "Equipamento inválido", "EQUIPMENT_INVALID");
    }

    const technician = await prisma.user.findFirst({
      where: { id: data.technicianId, tenantId: data.tenantId },
    });
    if (!technician) {
      throw new AppError(400, "Técnico inválido", "TECHNICIAN_INVALID");
    }

    if (data.engineerId) {
      const engineer = await prisma.user.findFirst({
        where: { id: data.engineerId, tenantId: data.tenantId },
      });
      if (!engineer) throw new AppError(400, "Engenheiro inválido", "ENGINEER_INVALID");
    }

    const inspectionType = await prisma.inspectionType.findUnique({
      where: { id: data.inspectionTypeId },
    });
    if (!inspectionType) {
      throw new AppError(400, "Tipo de inspeção inválido", "TYPE_INVALID");
    }

    const inspectionNumber = await inspectionRepository.generateInspectionNumber(data.tenantId);

    // Auto-attach checklist template from type (first active one)
    let checklistTemplateId = data.checklistTemplateId || null;
    if (!checklistTemplateId) {
      const tpl = await prisma.checklistTemplate.findFirst({
        where: { tenantId: data.tenantId, inspectionTypeId: data.inspectionTypeId, isActive: true },
      });
      checklistTemplateId = tpl?.id || null;
    }

    const inspection = await inspectionRepository.create({
      tenantId: data.tenantId,
      inspectionTypeId: data.inspectionTypeId,
      inspectionNumber,
      clientId: data.clientId,
      unitId: data.unitId || null,
      equipmentId: data.equipmentId,
      inspectionDate: new Date(data.inspectionDate),
      startTime: data.startTime,
      endTime: data.endTime,
      technicianId: data.technicianId,
      engineerId: data.engineerId || null,
      clientResponsible: data.clientResponsible,
      equipmentSituation: data.equipmentSituation,
      motivo: data.motivo,
      observacoesIniciais: data.observacoesIniciais,
      periodicidade: data.periodicidade,
      nextInspectionDate: data.nextInspectionDate ? new Date(data.nextInspectionDate) : null,
      checklistTemplateId,
      checklistVersion: 1,
      status: "rascunho",
      createdBy: userId,
      updatedBy: userId,
    });

    await inspectionRepository.addStatusHistory({
      tenantId: data.tenantId,
      inspectionId: inspection.id,
      statusFrom: null,
      statusTo: "rascunho",
      reason: "Criação inicial",
      changedBy: userId,
    });

    await logAudit({
      tenantId: data.tenantId,
      userId,
      action: "create",
      entity: "inspection",
      entityId: inspection.id,
      newData: data,
    });

    return inspection;
  }

  async findById(id: string, tenantId: string) {
    const inspection = await inspectionRepository.findById(id, tenantId);
    if (!inspection) throw new AppError(404, "Inspeção não encontrada", "INSPECTION_NOT_FOUND");
    return inspection;
  }

  async findAll(tenantId: string, params: PaginationParams, filters: any) {
    return inspectionRepository.findAll(tenantId, params, filters);
  }

  async update(id: string, tenantId: string, data: any, userId: string) {
    const inspection = await this.findById(id, tenantId);
    if (["finalizado", "cancelado"].includes(inspection.status)) {
      throw new AppError(400, `Não é possível editar inspeção ${inspection.status}`, "INSPECTION_LOCKED");
    }
    if (data.engineerId) {
      const engineer = await prisma.user.findFirst({
        where: { id: data.engineerId, tenantId },
      });
      if (!engineer) throw new AppError(400, "Engenheiro inválido", "ENGINEER_INVALID");
    }
    return inspectionRepository.update(id, tenantId, {
      ...data,
      engineerId: data.engineerId || null,
      nextInspectionDate: data.nextInspectionDate ? new Date(data.nextInspectionDate) : undefined,
      inspectionDate: data.inspectionDate ? new Date(data.inspectionDate) : undefined,
      updatedBy: userId,
    });
  }

  async changeStatus(
    id: string,
    tenantId: string,
    newStatus: string,
    userId: string,
    userRole: string,
    reason?: string,
    notes?: string
  ) {
    const inspection = await this.findById(id, tenantId);
    const current = inspection.status;

    if (["finalizado", "cancelado"].includes(current)) {
      throw new AppError(400, `Inspeção ${current} não pode mudar de status`, "INSPECTION_LOCKED");
    }

    const allowed = VALID_TRANSITIONS[current] || [];
    if (!allowed.includes(newStatus)) {
      throw new AppError(
        400,
        `Transição inválida: ${current} → ${newStatus}`,
        "INVALID_TRANSITION"
      );
    }

    // Permission rules
    if (userRole === "technician") {
      const techAllowed = ["em_andamento", "aguardando_revisao", "rascunho"];
      if (!techAllowed.includes(newStatus)) {
        throw new AppError(403, "Técnico não tem permissão para esta transição", "NO_PERMISSION");
      }
    }
    if (["aprovado", "reprovado", "em_revisao", "finalizado"].includes(newStatus)) {
      if (!["engineer", "admin", "super_admin"].includes(userRole)) {
        throw new AppError(403, "Apenas engenheiro pode aprovar/reprovar/finalizar", "NO_PERMISSION");
      }
    }
    if (newStatus === "cancelado" && !reason) {
      throw new AppError(400, "Cancelamento exige motivo", "CANCELLATION_REASON_REQUIRED");
    }

    await inspectionRepository.addStatusHistory({
      tenantId,
      inspectionId: id,
      statusFrom: current,
      statusTo: newStatus,
      reason,
      notes,
      changedBy: userId,
    });

    const updateData: any = { status: newStatus, updatedBy: userId };

    if (newStatus === "finalizado" && inspection.nextInspectionDate) {
      // Update equipment next inspection
      await prisma.equipment.update({
        where: { id: inspection.equipmentId },
        data: { nextInspection: inspection.nextInspectionDate },
      });
    }

    const result = await inspectionRepository.update(id, tenantId, updateData);

    await logAudit({
      tenantId,
      userId,
      action: "status_change",
      entity: "inspection",
      entityId: id,
      oldData: { status: current },
      newData: { status: newStatus },
    });

    return result;
  }

  async saveAnswers(id: string, tenantId: string, answers: any[], userId: string) {
    const inspection = await this.findById(id, tenantId);
    if (["finalizado", "cancelado"].includes(inspection.status)) {
      throw new AppError(400, "Inspeção bloqueada para edição", "INSPECTION_LOCKED");
    }

    // Validate mandatory answers if status requires
    if (inspection.status === "aguardando_revisao" || inspection.status === "em_revisao") {
      const missing = answers.filter((a) => a.isMandatory && !a.notApplicable && !a.answerValue && !a.answerNumeric && !a.answerDate);
      if (missing.length > 0) {
        throw new AppError(400, `${missing.length} pergunta(s) obrigatória(s) sem resposta`, "MISSING_MANDATORY");
      }
    }

    // Calculate progress
    const totalQuestions = answers.length || 1;
    const answered = answers.filter((a) => a.notApplicable || a.answerValue || a.answerNumeric || a.answerDate).length;
    const progress = Math.round((answered / totalQuestions) * 100);

    await inspectionRepository.saveAnswers(id, tenantId, answers);
    return inspectionRepository.update(id, tenantId, { progress, updatedBy: userId });
  }

  async addMeasurement(id: string, tenantId: string, data: any, userId: string) {
    const inspection = await this.findById(id, tenantId);
    if (["finalizado", "cancelado"].includes(inspection.status)) {
      throw new AppError(400, "Inspeção bloqueada", "INSPECTION_LOCKED");
    }

    const measurement = await measurementRepository.add(id, tenantId, {
      ...data,
      answeredBy: userId,
    });

    // Auto-create irregularity if outside limits
    if (measurement.result === "abaixo_limite" || measurement.result === "acima_limite") {
      await irregularityRepository.add(id, tenantId, {
        code: `NC-${Date.now().toString().slice(-6)}`,
        title: `Medição fora dos limites: ${data.name}`,
        description: `${data.name} = ${data.value}${data.unit ? " " + data.unit : ""} (esperado: ${data.minValue ?? "-"} a ${data.maxValue ?? "-"} ${data.unit ?? ""})`,
        origin: "medicao",
        sourceKey: measurement.id,
        classification: data.maxValue && data.value > data.maxValue * 1.2 ? "condicao_insegura" : "nao_conformidade",
        criticidade: data.maxValue && data.value > data.maxValue * 1.5 ? "alta" : "media",
        recomendacao: "Verificar instrumento de medição e calibragem. Avaliar condições operacionais.",
        status: "aberta",
        createdBy: userId,
      });
    }

    return measurement;
  }

  async listMeasurements(id: string, tenantId: string) {
    return measurementRepository.listByInspection(id);
  }

  async addIrregularity(id: string, tenantId: string, data: any, userId: string) {
    const inspection = await this.findById(id, tenantId);
    if (["finalizado", "cancelado"].includes(inspection.status)) {
      throw new AppError(400, "Inspeção bloqueada", "INSPECTION_LOCKED");
    }
    return irregularityRepository.add(id, tenantId, {
      ...data,
      prazo: data.prazo ? new Date(data.prazo) : null,
      code: data.code || `NC-${Date.now().toString().slice(-6)}`,
      createdBy: userId,
    });
  }

  async listIrregularities(id: string, tenantId: string) {
    return irregularityRepository.listByInspection(id);
  }

  async addRecommendation(id: string, tenantId: string, data: any, userId: string) {
    const inspection = await this.findById(id, tenantId);
    if (["finalizado", "cancelado"].includes(inspection.status)) {
      throw new AppError(400, "Inspeção bloqueada", "INSPECTION_LOCKED");
    }
    return recommendationRepository.add(id, tenantId, {
      ...data,
      prazo: data.prazo ? new Date(data.prazo) : null,
      irregularityId: data.irregularityId || null,
      createdBy: userId,
    });
  }

  async listRecommendations(id: string, tenantId: string) {
    return recommendationRepository.listByInspection(id);
  }

  async saveTechnicalOpinion(id: string, tenantId: string, data: any, userId: string, userRole: string) {
    const inspection = await this.findById(id, tenantId);
    if (!["engineer", "admin", "super_admin"].includes(userRole)) {
      throw new AppError(403, "Apenas engenheiro/admin pode emitir parecer", "NO_PERMISSION");
    }
    if (["finalizado", "cancelado"].includes(inspection.status)) {
      throw new AppError(400, "Inspeção bloqueada", "INSPECTION_LOCKED");
    }
    // Block automatic approval if critical irregularity open
    const irregularities = await irregularityRepository.listByInspection(id);
    const critical = irregularities.find(
      (i) => i.criticidade === "critica" && !["corrigida", "validada", "cancelada"].includes(i.status)
    );
    if (data.finalStatus === "aprovado" && critical) {
      throw new AppError(
        400,
        "Não é possível aprovar com irregularidade crítica em aberto",
        "CRITICAL_IRREGULARITY_OPEN"
      );
    }

    const opinion = await technicalOpinionRepository.upsert(id, tenantId, {
      ...data,
      prazoCorrecao: data.prazoCorrecao ? new Date(data.prazoCorrecao) : null,
    });

    await logAudit({
      tenantId,
      userId,
      action: "technical_opinion",
      entity: "inspection",
      entityId: id,
      newData: data,
    });

    return opinion;
  }

  async softDelete(id: string, tenantId: string, userId: string, userRole: string) {
    if (!["admin", "super_admin"].includes(userRole)) {
      throw new AppError(403, "Apenas administradores podem cancelar inspeções", "NO_PERMISSION");
    }
    const inspection = await this.findById(id, tenantId);
    if (inspection.status === "cancelado") {
      throw new AppError(400, "Inspeção já está cancelada", "ALREADY_CANCELLED");
    }
    const result = await prisma.inspection.update({
      where: { id },
      data: { deletedAt: new Date(), status: "cancelado" },
    });

    await logAudit({
      tenantId,
      userId,
      action: "delete",
      entity: "inspection",
      entityId: id,
    });

    return result;
  }

  async addPhoto(id: string, tenantId: string, data: { filename: string; originalName: string; mimetype: string; size: number; legenda?: string }) {
    await this.findById(id, tenantId);
    return prisma.inspectionPhoto.create({
      data: {
        inspectionId: id,
        tenantId,
        filename: data.filename,
        originalName: data.originalName,
        mimetype: data.mimetype,
        size: data.size,
        legenda: data.legenda || null,
      },
    });
  }

  async deletePhoto(photoId: string, tenantId: string) {
    const photo = await prisma.inspectionPhoto.findFirst({ where: { id: photoId, tenantId } });
    if (!photo) throw new AppError(404, "Foto não encontrada", "PHOTO_NOT_FOUND");
    return prisma.inspectionPhoto.delete({ where: { id: photoId } });
  }

  async addAttachment(id: string, tenantId: string, data: { filename: string; originalName: string; mimetype: string; size: number; tipo?: string; descricao?: string }) {
    await this.findById(id, tenantId);
    return prisma.inspectionAttachment.create({
      data: {
        inspectionId: id,
        tenantId,
        filename: data.filename,
        originalName: data.originalName,
        mimetype: data.mimetype,
        size: data.size,
        tipo: data.tipo || null,
        descricao: data.descricao || null,
      },
    });
  }

  async deleteAttachment(attachmentId: string, tenantId: string) {
    const attachment = await prisma.inspectionAttachment.findFirst({ where: { id: attachmentId, tenantId } });
    if (!attachment) throw new AppError(404, "Anexo não encontrado", "ATTACHMENT_NOT_FOUND");
    return prisma.inspectionAttachment.delete({ where: { id: attachmentId } });
  }
}

export const inspectionService = new InspectionService();