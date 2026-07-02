import prisma from "../config/prisma";
import { PaginationParams, PaginatedResponse, createPaginatedResponse } from "../utils/pagination";

export interface TenantCreateInput {
  name: string;
  razaoSocial?: string;
  cnpj?: string;
  email?: string;
  telefone?: string;
  endereco?: any;
  plan?: string;
  status?: string;
}

export interface TenantUpdateInput {
  name?: string;
  razaoSocial?: string;
  cnpj?: string;
  email?: string;
  telefone?: string;
  endereco?: any;
  plan?: string;
  status?: string;
}

export class TenantRepository {
  async create(data: TenantCreateInput) {
    return prisma.tenant.create({
      data: {
        name: data.name,
        razaoSocial: data.razaoSocial,
        cnpj: data.cnpj?.replace(/[^\d]/g, "") || null,
        email: data.email,
        telefone: data.telefone,
        endereco: data.endereco || undefined,
        plan: data.plan || "free",
        status: data.status || "ativo",
      },
    });
  }

  async findById(id: string) {
    return prisma.tenant.findUnique({ where: { id } });
  }

  async findByCnpj(cnpj: string) {
    return prisma.tenant.findUnique({
      where: { cnpj: cnpj.replace(/[^\d]/g, "") },
    });
  }

  async findByEmail(email: string) {
    return prisma.tenant.findFirst({
      where: { email, deletedAt: null },
    });
  }

  async findAll(params: PaginationParams, filters?: { status?: string; search?: string }): Promise<PaginatedResponse<any>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const where: any = { deletedAt: null };

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { razaoSocial: { contains: filters.search } },
        { cnpj: { contains: filters.search } },
        { email: { contains: filters.search } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.tenant.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.tenant.count({ where }),
    ]);

    return createPaginatedResponse(data, total, params);
  }

  async update(id: string, data: TenantUpdateInput) {
    return prisma.tenant.update({
      where: { id },
      data: {
        name: data.name,
        razaoSocial: data.razaoSocial,
        cnpj: data.cnpj?.replace(/[^\d]/g, ""),
        email: data.email,
        telefone: data.telefone,
        endereco: data.endereco,
        plan: data.plan,
        status: data.status,
      },
    });
  }

  async suspend(id: string) {
    return prisma.tenant.update({
      where: { id },
      data: { status: "suspenso", isActive: false },
    });
  }

  async activate(id: string) {
    return prisma.tenant.update({
      where: { id },
      data: { status: "ativo", isActive: true },
    });
  }

  async softDelete(id: string) {
    return prisma.tenant.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }
}

export const tenantRepository = new TenantRepository();