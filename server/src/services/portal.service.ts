import prisma from "../config/prisma";
import { AppError } from "../middleware/error.middleware";

export class PortalService {
  async getClientContext(userId: string, tenantId: string) {
    const user = await prisma.user.findFirst({
      where: { id: userId, tenantId, deletedAt: null },
      include: { client: true },
    });

    if (!user) throw new AppError(404, "Usuário não encontrado", "USER_NOT_FOUND");
    if (user.role !== "client") throw new AppError(403, "Acesso restrito ao portal do cliente", "NOT_CLIENT");
    if (!user.clientId) throw new AppError(403, "Usuário não vinculado a um cliente", "CLIENT_NOT_LINKED");

    return { user, client: user.client };
  }

  async getDashboard(userId: string, tenantId: string) {
    const { client } = await this.getClientContext(userId, tenantId);

    const [totalEquipments, totalInspections, openIrregularities, latestInspections] = await Promise.all([
      prisma.equipment.count({ where: { clientId: client!.id, tenantId, deletedAt: null } }),
      prisma.inspection.count({ where: { clientId: client!.id, tenantId, deletedAt: null } }),
      prisma.irregularity.count({
        where: {
          inspection: { clientId: client!.id, tenantId },
          status: { in: ["aberta", "em_analise", "em_correcao"] },
        },
      }),
      prisma.inspection.findMany({
        where: { clientId: client!.id, tenantId, deletedAt: null },
        orderBy: { inspectionDate: "desc" },
        take: 5,
        include: {
          equipment: { select: { id: true, name: true } },
          inspectionType: { select: { id: true, name: true } },
        },
      }),
    ]);

    return {
      client: { id: client!.id, name: client!.name, razaoSocial: client!.razaoSocial },
      stats: { totalEquipments, totalInspections, openIrregularities },
      latestInspections,
    };
  }

  async listInspections(userId: string, tenantId: string) {
    const { client } = await this.getClientContext(userId, tenantId);

    return prisma.inspection.findMany({
      where: { clientId: client!.id, tenantId, deletedAt: null },
      orderBy: { inspectionDate: "desc" },
      include: {
        equipment: { select: { id: true, name: true, qrCode: true } },
        unit: { select: { id: true, name: true } },
        inspectionType: { select: { id: true, name: true } },
        technician: { select: { id: true, name: true } },
        irregularities: { select: { id: true, status: true, criticidade: true } },
        technicalOpinion: { select: { id: true, finalStatus: true } },
      },
    });
  }

  async getInspection(userId: string, tenantId: string, inspectionId: string) {
    const { client } = await this.getClientContext(userId, tenantId);

    const inspection = await prisma.inspection.findFirst({
      where: { id: inspectionId, clientId: client!.id, tenantId, deletedAt: null },
      include: {
        equipment: true,
        unit: true,
        inspectionType: true,
        technician: { select: { id: true, name: true } },
        engineer: { select: { id: true, name: true } },
        answers: true,
        measurements: true,
        irregularities: true,
        recommendations: true,
        technicalOpinion: true,
        photos: true,
        attachments: true,
      },
    });

    if (!inspection) throw new AppError(404, "Inspeção não encontrada", "INSPECTION_NOT_FOUND");
    return inspection;
  }

  async listEquipments(userId: string, tenantId: string) {
    const { client } = await this.getClientContext(userId, tenantId);

    return prisma.equipment.findMany({
      where: { clientId: client!.id, tenantId, deletedAt: null },
      orderBy: { name: "asc" },
      include: {
        unit: { select: { id: true, name: true } },
        category: { select: { id: true, name: true } },
        _count: { select: { inspections: true } },
      },
    });
  }
}

export const portalService = new PortalService();
