import { AppError } from "../middleware/error.middleware";
import { tenantRepository } from "../repositories/tenant.repository";
import { userRepository } from "../repositories/user.repository";
import { PaginationParams } from "../utils/pagination";
import { logAudit } from "../services/audit.service";

export class TenantService {
  async create(data: {
    name: string;
    razaoSocial?: string;
    cnpj?: string;
    email?: string;
    telefone?: string;
    endereco?: Record<string, unknown>;
    plan?: string;
  }) {
    if (data.cnpj) {
      const existing = await tenantRepository.findByCnpj(data.cnpj);
      if (existing) {
        throw new AppError(409, "CNPJ já cadastrado", "CNPJ_EXISTS");
      }
    }

    if (data.email) {
      const existing = await tenantRepository.findByEmail(data.email);
      if (existing) {
        throw new AppError(409, "E-mail já cadastrado", "EMAIL_EXISTS");
      }
    }

    const tenant = await tenantRepository.create({
      name: data.name,
      razaoSocial: data.razaoSocial,
      cnpj: data.cnpj,
      email: data.email,
      telefone: data.telefone,
      endereco: data.endereco,
      plan: data.plan || "free",
      status: "ativo",
    });

    await logAudit({
      tenantId: tenant.id,
      action: "create",
      entity: "tenant",
      entityId: tenant.id,
      newData: data,
    });

    return tenant;
  }

  async findById(id: string) {
    const tenant = await tenantRepository.findById(id);
    if (!tenant) {
      throw new AppError(404, "Empresa não encontrada", "TENANT_NOT_FOUND");
    }
    return tenant;
  }

  async findAll(params: PaginationParams, filters?: { status?: string; search?: string }) {
    return tenantRepository.findAll(params, filters);
  }

  async update(id: string, data: {
    name?: string;
    razaoSocial?: string;
    cnpj?: string;
    email?: string;
    telefone?: string;
    endereco?: Record<string, unknown>;
    status?: string;
    plan?: string;
  }) {
    await this.findById(id);

    if (data.cnpj) {
      const existing = await tenantRepository.findByCnpj(data.cnpj);
      if (existing && existing.id !== id) {
        throw new AppError(409, "CNPJ já cadastrado", "CNPJ_EXISTS");
      }
    }

    if (data.email) {
      const existing = await tenantRepository.findByEmail(data.email);
      if (existing && existing.id !== id) {
        throw new AppError(409, "E-mail já cadastrado", "EMAIL_EXISTS");
      }
    }

    return tenantRepository.update(id, data);
  }

  async suspend(id: string) {
    await this.findById(id);
    const result = await tenantRepository.suspend(id);

    await logAudit({
      tenantId: id,
      action: "update",
      entity: "tenant",
      entityId: id,
      oldData: { status: "ativo" },
      newData: { status: "suspenso" },
    });

    return result;
  }

  async activate(id: string) {
    await this.findById(id);
    const result = await tenantRepository.activate(id);

    await logAudit({
      tenantId: id,
      action: "update",
      entity: "tenant",
      entityId: id,
      oldData: { status: "suspenso" },
      newData: { status: "ativo" },
    });

    return result;
  }

  async delete(id: string) {
    await this.findById(id);
    return tenantRepository.softDelete(id);
  }
}

export const tenantService = new TenantService();