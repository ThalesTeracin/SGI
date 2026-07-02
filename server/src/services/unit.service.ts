import { AppError } from "../middleware/error.middleware";
import { unitRepository } from "../repositories/unit.repository";
import { clientRepository } from "../repositories/client.repository";
import { PaginationParams } from "../utils/pagination";
import { logAudit } from "./audit.service";

export class UnitService {
  async create(data: any) {
    const client = await clientRepository.findById(data.clientId, data.tenantId);
    if (!client) {
      throw new AppError(404, "Cliente não encontrado", "CLIENT_NOT_FOUND");
    }

    const unit = await unitRepository.create(data);

    await logAudit({
      tenantId: data.tenantId,
      userId: data.createdBy,
      action: "create",
      entity: "unit",
      entityId: unit.id,
      newData: unit,
    });

    return unit;
  }

  async findById(id: string, tenantId: string) {
    const unit = await unitRepository.findById(id, tenantId);
    if (!unit) throw new AppError(404, "Unidade não encontrada", "UNIT_NOT_FOUND");
    return unit;
  }

  async findAll(tenantId: string, params: PaginationParams, filters: any) {
    return unitRepository.findAll(tenantId, params, filters);
  }

  async update(id: string, tenantId: string, data: any) {
    const old = await this.findById(id, tenantId);
    const updated = await unitRepository.update(id, tenantId, data);

    await logAudit({
      tenantId,
      userId: data.updatedBy || data.createdBy,
      action: "update",
      entity: "unit",
      entityId: id,
      oldData: old,
      newData: updated,
    });

    return updated;
  }

  async softDelete(id: string, tenantId: string, userId: string) {
    const old = await this.findById(id, tenantId);
    await unitRepository.softDelete(id, tenantId, userId);

    await logAudit({
      tenantId,
      userId,
      action: "delete",
      entity: "unit",
      entityId: id,
      oldData: old,
    });
  }

  async restore(id: string, tenantId: string, userId: string) {
    return unitRepository.restore(id, tenantId, userId);
  }
}

export const unitService = new UnitService();