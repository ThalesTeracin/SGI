import prisma from "../config/prisma";

export class PlanRepository {
  async findAll() {
    return prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  }

  async findById(id: string) {
    return prisma.plan.findUnique({ where: { id } });
  }

  async findByCode(code: string) {
    return prisma.plan.findUnique({ where: { code } });
  }

  async findPublic() {
    return prisma.plan.findMany({
      where: { isActive: true, isPublic: true },
      orderBy: { sortOrder: "asc" },
    });
  }
}

export const planRepository = new PlanRepository();
