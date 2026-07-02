import prisma from "../config/prisma";

export class RecommendationRepository {
  async add(inspectionId: string, tenantId: string, data: any) {
    return prisma.recommendation.create({
      data: { inspectionId, tenantId, ...data },
    });
  }

  async listByInspection(inspectionId: string) {
    return prisma.recommendation.findMany({
      where: { inspectionId },
      orderBy: { createdAt: "desc" },
    });
  }

  async update(id: string, tenantId: string, data: any) {
    return prisma.recommendation.update({ where: { id }, data });
  }

  async delete(id: string, tenantId: string) {
    return prisma.recommendation.delete({ where: { id } });
  }
}

export const recommendationRepository = new RecommendationRepository();
