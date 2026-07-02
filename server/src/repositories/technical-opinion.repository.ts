import prisma from "../config/prisma";

export class TechnicalOpinionRepository {
  async add(inspectionId: string, tenantId: string, data: any) {
    return prisma.technicalOpinion.create({
      data: { inspectionId, tenantId, ...data, parecerDate: new Date() },
    });
  }

  async update(id: string, tenantId: string, data: any) {
    return prisma.technicalOpinion.update({ where: { id }, data });
  }

  async upsert(inspectionId: string, tenantId: string, data: any) {
    const existing = await prisma.technicalOpinion.findUnique({
      where: { inspectionId },
    });
    if (existing) {
      return prisma.technicalOpinion.update({
        where: { id: existing.id },
        data: { ...data, parecerDate: new Date() },
      });
    }
    return prisma.technicalOpinion.create({
      data: { inspectionId, tenantId, ...data, parecerDate: new Date() },
    });
  }
}

export const technicalOpinionRepository = new TechnicalOpinionRepository();
