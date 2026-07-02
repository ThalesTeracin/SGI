import prisma from "../config/prisma";

export class MeasurementRepository {
  async add(inspectionId: string, tenantId: string, data: any) {
    // Determine result based on limits
    let result = "nao_informado";
    if (data.value !== undefined && data.value !== null) {
      if (data.minValue !== undefined && data.minValue !== null && data.value < data.minValue) result = "abaixo_limite";
      else if (data.maxValue !== undefined && data.maxValue !== null && data.value > data.maxValue) result = "acima_limite";
      else result = "dentro_limite";
    }

    return prisma.measurement.create({
      data: {
        inspectionId,
        tenantId,
        result,
        ...data,
      },
    });
  }

  async listByInspection(inspectionId: string) {
    return prisma.measurement.findMany({
      where: { inspectionId },
      orderBy: { measuredAt: "desc" },
    });
  }

  async delete(id: string, tenantId: string) {
    return prisma.measurement.delete({ where: { id } });
  }
}

export const measurementRepository = new MeasurementRepository();
