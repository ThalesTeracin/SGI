import prisma from "../config/prisma";

export class IrregularityRepository {
  async add(inspectionId: string, tenantId: string, data: any) {
    return prisma.irregularity.create({
      data: {
        inspectionId,
        tenantId,
        ...data,
      },
    });
  }

  async listByInspection(inspectionId: string) {
    return prisma.irregularity.findMany({
      where: { inspectionId },
      orderBy: { createdAt: "desc" },
    });
  }

  async update(id: string, tenantId: string, data: any) {
    return prisma.irregularity.update({ where: { id }, data });
  }

  async delete(id: string, tenantId: string) {
    return prisma.irregularity.delete({ where: { id } });
  }
}

export const irregularityRepository = new IrregularityRepository();
