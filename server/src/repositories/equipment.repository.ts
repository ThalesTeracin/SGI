import prisma from "../config/prisma";
import { PaginationParams, PaginatedResponse, createPaginatedResponse } from "../utils/pagination";
import { randomBytes } from "crypto";

export interface EquipmentFilters {
  clientId?: string;
  unitId?: string;
  categoryId?: string;
  status?: string;
  search?: string;
}

export class EquipmentRepository {
  async findById(id: string, tenantId: string) {
    return prisma.equipment.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        client: { select: { id: true, name: true, razaoSocial: true } },
        unit: { select: { id: true, name: true } },
        category: { select: { id: true, name: true } },
        photos: { orderBy: { ordem: "asc" } },
        documents: { orderBy: { createdAt: "desc" } },
      },
    });
  }

  async findByQRCode(qrCode: string) {
    return prisma.equipment.findFirst({
      where: { qrCode, deletedAt: null },
      include: {
        client: { select: { name: true, razaoSocial: true } },
        category: { select: { name: true } },
        tenant: { select: { name: true } },
      },
    });
  }

  async findAll(
    tenantId: string,
    params: PaginationParams,
    filters: EquipmentFilters
  ): Promise<PaginatedResponse<any>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const where: any = { tenantId, deletedAt: null };

    if (filters.clientId) where.clientId = filters.clientId;
    if (filters.unitId) where.unitId = filters.unitId;
    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.status) where.status = filters.status;
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { serialNumber: { contains: filters.search } },
        { patrimonio: { contains: filters.search } },
        { manufacturer: { contains: filters.search } },
        { model: { contains: filters.search } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.equipment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          client: { select: { id: true, name: true, razaoSocial: true } },
          unit: { select: { id: true, name: true } },
          category: { select: { id: true, name: true } },
          _count: { select: { photos: true, documents: true } },
        },
      }),
      prisma.equipment.count({ where }),
    ]);

    return createPaginatedResponse(data, total, params);
  }

  generateQRCode(): string {
    return `SGI-${randomBytes(8).toString("hex").toUpperCase()}`;
  }

  async create(data: any) {
    return prisma.equipment.create({
      data: {
        tenantId: data.tenantId,
        clientId: data.clientId,
        unitId: data.unitId || null,
        categoryId: data.categoryId || null,
        name: data.name,
        description: data.description,
        manufacturer: data.manufacturer,
        model: data.model,
        serialNumber: data.serialNumber,
        patrimonio: data.patrimonio,
        yearOfManufacture: data.yearOfManufacture,
        installationDate: data.installationDate ? new Date(data.installationDate) : null,
        capacity: data.capacity,
        workingPressure: data.workingPressure,
        power: data.power,
        location: data.location,
        responsavel: data.responsavel,
        situacao: data.situacao,
        conservationState: data.conservationState,
        technicalNotes: data.technicalNotes,
        nextInspection: data.nextInspection ? new Date(data.nextInspection) : null,
        qrCode: data.qrCode,
        createdBy: data.createdBy,
        updatedBy: data.createdBy,
      },
    });
  }

  async update(id: string, tenantId: string, data: any) {
    return prisma.equipment.update({
      where: { id },
      data: {
        clientId: data.clientId,
        unitId: data.unitId || null,
        categoryId: data.categoryId || null,
        name: data.name,
        description: data.description,
        manufacturer: data.manufacturer,
        model: data.model,
        serialNumber: data.serialNumber,
        patrimonio: data.patrimonio,
        yearOfManufacture: data.yearOfManufacture,
        installationDate: data.installationDate ? new Date(data.installationDate) : undefined,
        capacity: data.capacity,
        workingPressure: data.workingPressure,
        power: data.power,
        location: data.location,
        responsavel: data.responsavel,
        situacao: data.situacao,
        conservationState: data.conservationState,
        technicalNotes: data.technicalNotes,
        nextInspection: data.nextInspection ? new Date(data.nextInspection) : undefined,
        status: data.status,
        updatedBy: data.updatedBy,
      },
    });
  }

  async softDelete(id: string, tenantId: string, userId: string) {
    return prisma.equipment.update({
      where: { id },
      data: { deletedAt: new Date(), status: "inativo", updatedBy: userId },
    });
  }

  async restore(id: string, tenantId: string, userId: string) {
    return prisma.equipment.update({
      where: { id },
      data: { deletedAt: null, status: "ativo", updatedBy: userId },
    });
  }

  async addPhoto(equipmentId: string, tenantId: string, data: any) {
    return prisma.equipmentPhoto.create({
      data: {
        equipmentId,
        tenantId,
        filename: data.filename,
        originalName: data.originalname,
        mimetype: data.mimetype,
        size: data.size,
        legenda: data.legenda,
        ordem: data.ordem || 0,
      },
    });
  }

  async deletePhoto(photoId: string, tenantId: string) {
    return prisma.equipmentPhoto.delete({
      where: { id: photoId },
    });
  }

  async getPhoto(photoId: string, tenantId: string) {
    return prisma.equipmentPhoto.findFirst({
      where: { id: photoId, tenantId },
    });
  }

  async addDocument(equipmentId: string, tenantId: string, data: any) {
    return prisma.equipmentDocument.create({
      data: {
        equipmentId,
        tenantId,
        filename: data.filename,
        originalName: data.originalname,
        mimetype: data.mimetype,
        size: data.size,
        tipo: data.tipo,
      },
    });
  }

  async deleteDocument(docId: string, tenantId: string) {
    return prisma.equipmentDocument.delete({
      where: { id: docId },
    });
  }

  async getDocument(docId: string, tenantId: string) {
    return prisma.equipmentDocument.findFirst({
      where: { id: docId, tenantId },
    });
  }
}

export const equipmentRepository = new EquipmentRepository();