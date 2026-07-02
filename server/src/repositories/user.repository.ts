import prisma from "../config/prisma";
import { hashPassword, verifyPassword } from "../utils/hash";
import { PaginationParams, PaginatedResponse, createPaginatedResponse } from "../utils/pagination";

export interface UserCreateInput {
  tenantId: string;
  name: string;
  email: string;
  password: string;
  role?: string;
  clientId?: string;
}

export interface UserUpdateInput {
  name?: string;
  email?: string;
  role?: string;
  isActive?: boolean;
  clientId?: string;
}

export class UserRepository {
  async create(data: UserCreateInput) {
    const hashedPassword = await hashPassword(data.password);
    return prisma.user.create({
      data: {
        tenantId: data.tenantId,
        clientId: data.clientId || null,
        name: data.name,
        email: data.email.toLowerCase(),
        password: hashedPassword,
        role: data.role || "technician",
      },
    });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { tenant: true },
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { tenant: true },
    });
  }

  async findByEmailAndTenant(email: string, tenantId: string) {
    return prisma.user.findFirst({
      where: { email: email.toLowerCase(), tenantId, deletedAt: null },
      include: { tenant: true },
    });
  }

  async findAll(
    tenantId: string,
    params: PaginationParams,
    filters?: { role?: string; isActive?: boolean; search?: string }
  ): Promise<PaginatedResponse<any>> {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const where: any = { tenantId, deletedAt: null };

    if (filters?.role) where.role = filters.role;
    if (filters?.isActive !== undefined) where.isActive = filters.isActive;
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { email: { contains: filters.search } },
      ];
    }

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { tenant: { select: { id: true, name: true } } },
      }),
      prisma.user.count({ where }),
    ]);

    return createPaginatedResponse(data, total, params);
  }

  async update(id: string, data: UserUpdateInput) {
    return prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email?.toLowerCase(),
        role: data.role,
        isActive: data.isActive,
        clientId: data.clientId,
      },
    });
  }

  async updatePassword(id: string, newPassword: string) {
    const hashed = await hashPassword(newPassword);
    return prisma.user.update({
      where: { id },
      data: { password: hashed },
    });
  }

  async updateLastLogin(id: string) {
    return prisma.user.update({
      where: { id },
      data: { lastLoginAt: new Date() },
    });
  }

  async softDelete(id: string) {
    return prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }
}

export const userRepository = new UserRepository();