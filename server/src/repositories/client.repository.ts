import prisma from "../config/prisma";
import { PaginationParams, PaginatedResponse, createPaginatedResponse } from "../utils/pagination";

export interface ClientFilters {
  type?: string;
  status?: string;
  search?: string;
  includeDeleted?: boolean;
}

export class ClientRepository {
  async findById(id: string, tenantId: string) {
    return prisma.client.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: {
        units: { where: { deletedAt: null } },
        equipments: { where: { deletedAt: null }, take: 5 },
      },
    });
  }

  async findByCPF(cpf: string, tenantId: string, excludeId?: string) {
    const cleaned = cpf.replace(/[^\d]/g, "");
    return prisma.client.findFirst({
      where: {
        cpf: cleaned,
        tenantId,
        deletedAt: null,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });
  }

  async findByCNPJ(cnpj: string, tenantId: string, excludeId?: string) {
    const cleaned = cnpj.replace(/[^\d]/g, "");
    return prisma.client.findFirst({
      where: {
        cnpj: cleaned,
        tenantId,
        deletedAt: null,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });
  }

  async findAll(
    tenantId: string,
    params: PaginationParams,
    filters: ClientFilters
  ): Promise<PaginatedResponse<any>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const where: any = { tenantId };

    if (!filters.includeDeleted) {
      where.deletedAt = null;
    }

    if (filters.type) where.type = filters.type;
    if (filters.status) where.status = filters.status;
    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { razaoSocial: { contains: filters.search } },
        { nomeFantasia: { contains: filters.search } },
        { cpf: { contains: filters.search.replace(/[^\d]/g, "") } },
        { cnpj: { contains: filters.search.replace(/[^\d]/g, "") } },
        { email: { contains: filters.search } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.client.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: {
              units: { where: { deletedAt: null } },
              equipments: { where: { deletedAt: null } },
            },
          },
        },
      }),
      prisma.client.count({ where }),
    ]);

    return createPaginatedResponse(data, total, params);
  }

  async create(data: any) {
    return prisma.client.create({
      data: {
        tenantId: data.tenantId,
        type: data.type,
        name: data.name || data.razaoSocial,
        cpf: data.cpf?.replace(/[^\d]/g, "") || null,
        cnpj: data.cnpj?.replace(/[^\d]/g, "") || null,
        rg: data.rg,
        ie: data.ie,
        razaoSocial: data.razaoSocial,
        nomeFantasia: data.nomeFantasia,
        birthDate: data.birthDate ? new Date(data.birthDate) : null,
        responsavel: data.responsavel,
        email: data.email || null,
        telefone: data.telefone,
        whatsapp: data.whatsapp,
        endereco: data.endereco,
        observacoes: data.observacoes,
        createdBy: data.createdBy,
        updatedBy: data.createdBy,
      },
    });
  }

  async update(id: string, tenantId: string, data: any) {
    return prisma.client.update({
      where: { id },
      data: {
        name: data.name,
        cpf: data.cpf?.replace(/[^\d]/g, ""),
        cnpj: data.cnpj?.replace(/[^\d]/g, ""),
        rg: data.rg,
        ie: data.ie,
        razaoSocial: data.razaoSocial,
        nomeFantasia: data.nomeFantasia,
        birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
        responsavel: data.responsavel,
        email: data.email || null,
        telefone: data.telefone,
        whatsapp: data.whatsapp,
        endereco: data.endereco,
        observacoes: data.observacoes,
        status: data.status,
        updatedBy: data.updatedBy,
      },
    });
  }

  async softDelete(id: string, tenantId: string, userId: string) {
    return prisma.client.update({
      where: { id },
      data: { deletedAt: new Date(), status: "inativo", updatedBy: userId },
    });
  }

  async restore(id: string, tenantId: string, userId: string) {
    return prisma.client.update({
      where: { id },
      data: { deletedAt: null, status: "ativo", updatedBy: userId },
    });
  }
}

export const clientRepository = new ClientRepository();