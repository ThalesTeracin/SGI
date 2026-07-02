import prisma from "../config/prisma";

export class EquipmentCategoryRepository {
  async findAll() {
    return prisma.equipmentCategory.findMany({
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string) {
    return prisma.equipmentCategory.findUnique({ where: { id } });
  }

  async findByName(name: string) {
    return prisma.equipmentCategory.findUnique({ where: { name } });
  }

  async create(data: { name: string }) {
    return prisma.equipmentCategory.create({ data: { name: data.name } });
  }
}

export const equipmentCategoryRepository = new EquipmentCategoryRepository();