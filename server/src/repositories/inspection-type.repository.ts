import prisma from "../config/prisma";

export class InspectionTypeRepository {
  async findAll() {
    return prisma.inspectionType.findMany({
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string) {
    return prisma.inspectionType.findUnique({ where: { id } });
  }
}

export const inspectionTypeRepository = new InspectionTypeRepository();
