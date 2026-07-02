import prisma from "../config/prisma";

export class ChecklistTemplateRepository {
  async findAll(tenantId: string, inspectionTypeId?: string) {
    return prisma.checklistTemplate.findMany({
      where: {
        tenantId,
        ...(inspectionTypeId && { inspectionTypeId }),
      },
      include: { inspectionType: true, versions: { where: { isCurrent: true } } },
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string, tenantId: string) {
    return prisma.checklistTemplate.findFirst({
      where: { id, tenantId },
      include: { versions: { orderBy: { version: "desc" } }, inspectionType: true },
    });
  }

  async create(data: any) {
    return prisma.checklistTemplate.create({
      data: {
        ...data,
        versions: {
          create: { version: 1, sections: data.sections || {}, isCurrent: true },
        },
      },
    });
  }
}

export const checklistTemplateRepository = new ChecklistTemplateRepository();
