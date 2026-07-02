import prisma from "../config/prisma";
import { PaginationParams, PaginatedResponse, createPaginatedResponse } from "../utils/pagination";

export interface InspectionFilters {
  clientId?: string;
  equipmentId?: string;
  status?: string;
  inspectionTypeId?: string;
  technicianId?: string;
  engineerId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export class InspectionRepository {
  async findById(id: string, tenantId: string) {
    return prisma.inspection.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        inspectionType: true,
        client: { select: { id: true, name: true, razaoSocial: true } },
        unit: { select: { id: true, name: true } },
        equipment: { select: { id: true, name: true, qrCode: true } },
        technician: { select: { id: true, name: true, email: true } },
        engineer: { select: { id: true, name: true, email: true } },
        checklistTemplate: true,
        answers: true,
        measurements: true,
        irregularities: true,
        recommendations: true,
        photos: true,
        attachments: true,
        technicalOpinion: true,
        statusHistory: { orderBy: { createdAt: "desc" }, include: { /* no user include to keep simple */ } },
        reviews: { orderBy: { createdAt: "desc" } },
      },
    });
  }

  async findAll(
    tenantId: string,
    params: PaginationParams,
    filters: InspectionFilters
  ): Promise<PaginatedResponse<any>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const where: any = { tenantId, deletedAt: null };

    if (filters.clientId) where.clientId = filters.clientId;
    if (filters.equipmentId) where.equipmentId = filters.equipmentId;
    if (filters.status) where.status = filters.status;
    if (filters.inspectionTypeId) where.inspectionTypeId = filters.inspectionTypeId;
    if (filters.technicianId) where.technicianId = filters.technicianId;
    if (filters.engineerId) where.engineerId = filters.engineerId;
    if (filters.dateFrom || filters.dateTo) {
      where.inspectionDate = {};
      if (filters.dateFrom) where.inspectionDate.gte = new Date(filters.dateFrom);
      if (filters.dateTo) where.inspectionDate.lte = new Date(filters.dateTo);
    }
    if (filters.search) {
      where.OR = [
        { inspectionNumber: { contains: filters.search } },
        { motivo: { contains: filters.search } },
        { equipmentSituation: { contains: filters.search } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.inspection.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          inspectionType: { select: { id: true, name: true } },
          client: { select: { id: true, name: true, razaoSocial: true } },
          unit: { select: { id: true, name: true } },
          equipment: { select: { id: true, name: true } },
          technician: { select: { id: true, name: true } },
          engineer: { select: { id: true, name: true } },
          _count: {
            select: {
              answers: true,
              measurements: true,
              irregularities: true,
              recommendations: true,
              photos: true,
            },
          },
        },
      }),
      prisma.inspection.count({ where }),
    ]);

    return createPaginatedResponse(data, total, params);
  }

  async generateInspectionNumber(tenantId: string): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `INS-${year}`;
    const last = await prisma.inspection.findFirst({
      where: { tenantId, inspectionNumber: { startsWith: prefix } },
      orderBy: { inspectionNumber: "desc" },
    });
    let nextSequence = 1;
    if (last) {
      const m = last.inspectionNumber.match(/(\d+)$/);
      if (m) nextSequence = parseInt(m[1]) + 1;
    }
    return `${prefix}-${String(nextSequence).padStart(6, "0")}`;
  }

  async create(data: any) {
    return prisma.inspection.create({ data });
  }

  async update(id: string, tenantId: string, data: any) {
    return prisma.inspection.update({ where: { id }, data });
  }

  async addStatusHistory(data: any) {
    return prisma.inspectionStatusHistory.create({ data });
  }

  async saveAnswers(inspectionId: string, tenantId: string, answers: any[]) {
    // replace strategy: delete old and create new
    await prisma.inspectionAnswer.deleteMany({ where: { inspectionId, tenantId } });
    if (answers.length === 0) return;
    await prisma.inspectionAnswer.createMany({
      data: answers.map((a) => ({
        inspectionId,
        tenantId,
        ...a,
        answeredAt: new Date(),
      })),
    });
  }

  async getAnswers(inspectionId: string) {
    return prisma.inspectionAnswer.findMany({ where: { inspectionId } });
  }
}

export const inspectionRepository = new InspectionRepository();