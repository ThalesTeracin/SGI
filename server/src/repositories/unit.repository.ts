import prisma from "../config/prisma";
import { PaginationParams, PaginatedResponse, createPaginatedResponse } from "../utils/pagination";

export interface UnitFilters {
  clientId?: string;
  status?: string;
  search?: string;
}

export class UnitRepository {
  async findById(id: string, tenantId: string) {
    return prisma.unit.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        client: { select: { id: true, name: true, razaoSocial: true } },
        _count: { select: { equipments: { where: { deletedAt: null } } } },
      },
    });
  }

  async findAll(
    tenantId: string,
    params: PaginationParams,
    filters: UnitFilters
  ): Promise<PaginatedResponse<any>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const where: any = { tenantId, deletedAt: null };

    if (filters.clientId) where.clientId = filters.clientId;
    if (filters.status) where.status = filters.status;
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { codigo: { contains: filters.search } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.unit.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          client: { select: { id: true, name: true, razaoSocial: true } },
          _count: { select: { equipments: { where: { deletedAt: null } } } },
        },
      }),
      prisma.unit.count({ where }),
    ]);

    return createPaginatedResponse(data, total, params);
  }

  async create(data: any) {
    return prisma.unit.create({
      data: {
        tenantId: data.tenantId,
        clientId: data.clientId,
        name: data.name,
        codigo: data.codigo,
        endereco: data.endereco,
        responsavel: data.responsavel,
        telefone: data.telefone,
        email: data.email || null,
        observacoes: data.observacoes,
        createdBy: data.createdBy,
        updatedBy: data.createdBy,
      },
    });
  }

  async update(id: string, tenantId: string, data: any) {
    return prisma.unit.update({
      where: { id },
      data: {
        name: data.name,
        codigo: data.codigo,
        endereco: data.endereco,
        responsavel: data.responsavel,
        telefone: data.telefone,
        email: data.email || null,
        observacoes: data.observacoes,
        status: data.status,
        updatedBy: data.updatedBy,
      },
    });
  }

  async softDelete(id: string, tenantId: string, userId: string) {
    return prisma.unit.update({
      where: { id },
      data: { deletedAt: new Date(), status: "inativo", updatedBy: userId },
    });
  }

  async restore(id: string, tenantId: string, userId: string) {
    return prisma.unit.update({
      where: { id },
      data: { deletedAt: null, status: "ativo", updatedBy: userId },
    });
  }
}

export const unitRepository = new UnitRepository();