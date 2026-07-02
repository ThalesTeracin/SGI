import { AppError } from "../middleware/error.middleware";
import { clientRepository } from "../repositories/client.repository";
import { validateCPF, validateCNPJ, formatCPF, formatCNPJ } from "../utils/validators";
import { PaginationParams } from "../utils/pagination";
import { logAudit } from "../services/audit.service";

export class ClientService {
  async createPF(data: any) {
    if (data.cpf) {
      if (!validateCPF(data.cpf)) {
        throw new AppError(400, "CPF inválido", "INVALID_CPF");
      }
      data.cpf = formatCPF(data.cpf);
      const existing = await clientRepository.findByCPF(data.cpf, data.tenantId);
      if (existing) {
        throw new AppError(409, "CPF já cadastrado nesta empresa", "CPF_DUPLICATE");
      }
    }

    const client = await clientRepository.create({
      ...data,
      type: "pf",
      name: data.name,
    });

    await logAudit({
      tenantId: data.tenantId,
      userId: data.createdBy,
      action: "create",
      entity: "client",
      entityId: client.id,
      newData: data,
    });

    return client;
  }

  async createPJ(data: any) {
    if (data.cnpj) {
      if (!validateCNPJ(data.cnpj)) {
        throw new AppError(400, "CNPJ inválido", "INVALID_CNPJ");
      }
      data.cnpj = formatCNPJ(data.cnpj);
      const existing = await clientRepository.findByCNPJ(data.cnpj, data.tenantId);
      if (existing) {
        throw new AppError(409, "CNPJ já cadastrado nesta empresa", "CNPJ_DUPLICATE");
      }
    }

    const client = await clientRepository.create({
      ...data,
      type: "pj",
      name: data.razaoSocial,
    });

    await logAudit({
      tenantId: data.tenantId,
      userId: data.createdBy,
      action: "create",
      entity: "client",
      entityId: client.id,
      newData: data,
    });

    return client;
  }

  async findById(id: string, tenantId: string) {
    const client = await clientRepository.findById(id, tenantId);
    if (!client) throw new AppError(404, "Cliente não encontrado", "CLIENT_NOT_FOUND");
    return client;
  }

  async findAll(tenantId: string, params: PaginationParams, filters: any) {
    return clientRepository.findAll(tenantId, params, filters);
  }

  async update(id: string, tenantId: string, data: any) {
    await this.findById(id, tenantId);

    if (data.cpf) {
      if (!validateCPF(data.cpf)) {
        throw new AppError(400, "CPF inválido", "INVALID_CPF");
      }
      data.cpf = formatCPF(data.cpf);
      const existing = await clientRepository.findByCPF(data.cpf, tenantId, id);
      if (existing) {
        throw new AppError(409, "CPF já cadastrado", "CPF_DUPLICATE");
      }
    }

    if (data.cnpj) {
      if (!validateCNPJ(data.cnpj)) {
        throw new AppError(400, "CNPJ inválido", "INVALID_CNPJ");
      }
      data.cnpj = formatCNPJ(data.cnpj);
      const existing = await clientRepository.findByCNPJ(data.cnpj, tenantId, id);
      if (existing) {
        throw new AppError(409, "CNPJ já cadastrado", "CNPJ_DUPLICATE");
      }
    }

    const client = await clientRepository.update(id, tenantId, data);

    await logAudit({
      tenantId,
      userId: data.updatedBy,
      action: "update",
      entity: "client",
      entityId: id,
      newData: data,
    });

    return client;
  }

  async softDelete(id: string, tenantId: string, userId: string) {
    await this.findById(id, tenantId);
    const client = await clientRepository.softDelete(id, tenantId, userId);

    await logAudit({
      tenantId,
      userId,
      action: "delete",
      entity: "client",
      entityId: id,
    });

    return client;
  }

  async restore(id: string, tenantId: string, userId: string) {
    return clientRepository.restore(id, tenantId, userId);
  }
}

export const clientService = new ClientService();