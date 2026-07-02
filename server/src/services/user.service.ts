import { AppError } from "../middleware/error.middleware";
import { userRepository } from "../repositories/user.repository";
import { refreshTokenRepository } from "../repositories/refresh-token.repository";
import { PaginationParams, PaginatedResponse, createPaginatedResponse } from "../utils/pagination";
import { logAudit } from "../services/audit.service";
import prisma from "../config/prisma";

export class UserService {
  async create(data: { tenantId: string; name: string; email: string; password: string; role?: string; clientId?: string }) {
    const existing = await userRepository.findByEmailAndTenant(data.email, data.tenantId);
    if (existing) {
      throw new AppError(409, "E-mail já cadastrado nesta empresa", "EMAIL_EXISTS");
    }

    if (data.role === "client" && !data.clientId) {
      throw new AppError(400, "Usuário do tipo cliente deve estar vinculado a um cadastro de cliente", "CLIENT_ID_REQUIRED");
    }

    const user = await userRepository.create(data);

    await logAudit({
      tenantId: data.tenantId,
      action: "create",
      entity: "user",
      entityId: user.id,
      newData: data,
    });

    return user;
  }

  async findById(id: string, requesterTenantId: string, requesterRole: string) {
    const user = await userRepository.findById(id);
    if (!user || user.deletedAt) {
      throw new AppError(404, "Usuário não encontrado", "USER_NOT_FOUND");
    }

    if (requesterRole !== "super_admin" && user.tenantId !== requesterTenantId) {
      throw new AppError(403, "Acesso negado a este usuário", "ACCESS_DENIED");
    }

    return user;
  }

  async findAll(
    requesterTenantId: string,
    params: PaginationParams,
    filters?: { role?: string; isActive?: boolean; search?: string },
    requesterRole?: string
  ): Promise<PaginatedResponse<any>> {
    const where: any = { deletedAt: null };

    if (requesterRole !== "super_admin") {
      where.tenantId = requesterTenantId;
    }

    if (filters?.role) where.role = filters.role;
    if (filters?.isActive !== undefined) where.isActive = filters.isActive;
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { email: { contains: filters.search } },
      ];
    }

    const { page, limit } = params;
    const skip = (page - 1) * limit;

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

  async update(id: string, data: any, requesterTenantId: string, requesterRole: string) {
    const user = await this.findById(id, requesterTenantId, requesterRole);
    
    if (data.email && data.email !== user.email) {
      const existing = await userRepository.findByEmailAndTenant(data.email, user.tenantId);
      if (existing) throw new AppError(409, "E-mail já cadastrado", "EMAIL_EXISTS");
    }

    const result = await userRepository.update(id, data);

    await logAudit({
      tenantId: requesterTenantId,
      action: "update",
      entity: "user",
      entityId: id,
      newData: data,
    });

    return result;
  }

  async delete(id: string, requesterTenantId: string, requesterRole: string) {
    await this.findById(id, requesterTenantId, requesterRole);
    await userRepository.softDelete(id);
    await refreshTokenRepository.revokeAllForUser(id);

    await logAudit({
      tenantId: requesterTenantId,
      action: "delete",
      entity: "user",
      entityId: id,
    });
  }
}

export const userService = new UserService();