import { AppError } from "../middleware/error.middleware";
import { equipmentRepository } from "../repositories/equipment.repository";
import { clientRepository } from "../repositories/client.repository";
import { unitRepository } from "../repositories/unit.repository";
import { PaginationParams } from "../utils/pagination";
import { logAudit } from "../services/audit.service";
import fs from "fs";
import path from "path";

export class EquipmentService {
  async create(data: any) {
    const client = await clientRepository.findById(data.clientId, data.tenantId);
    if (!client) {
      throw new AppError(404, "Cliente não encontrado", "CLIENT_NOT_FOUND");
    }

    if (data.unitId) {
      const unit = await unitRepository.findById(data.unitId, data.tenantId);
      if (!unit) {
        throw new AppError(404, "Unidade não encontrada", "UNIT_NOT_FOUND");
      }
      if (unit.clientId !== data.clientId) {
        throw new AppError(400, "Unidade não pertence ao cliente", "UNIT_CLIENT_MISMATCH");
      }
    }

    data.qrCode = equipmentRepository.generateQRCode();
    const equipment = await equipmentRepository.create(data);

    await logAudit({
      tenantId: data.tenantId,
      userId: data.createdBy,
      action: "create",
      entity: "equipment",
      entityId: equipment.id,
      newData: data,
    });

    return equipment;
  }

  async findById(id: string, tenantId: string) {
    const equipment = await equipmentRepository.findById(id, tenantId);
    if (!equipment) throw new AppError(404, "Equipamento não encontrado", "EQUIPMENT_NOT_FOUND");
    return equipment;
  }

  async findAll(tenantId: string, params: PaginationParams, filters: any) {
    return equipmentRepository.findAll(tenantId, params, filters);
  }

  async update(id: string, tenantId: string, data: any) {
    await this.findById(id, tenantId);
    const equipment = await equipmentRepository.update(id, tenantId, data);

    await logAudit({
      tenantId,
      userId: data.updatedBy,
      action: "update",
      entity: "equipment",
      entityId: id,
      newData: data,
    });

    return equipment;
  }

  async softDelete(id: string, tenantId: string, userId: string) {
    await this.findById(id, tenantId);
    const equipment = await equipmentRepository.softDelete(id, tenantId, userId);

    await logAudit({
      tenantId,
      userId,
      action: "delete",
      entity: "equipment",
      entityId: id,
    });

    return equipment;
  }

  async restore(id: string, tenantId: string, userId: string) {
    return equipmentRepository.restore(id, tenantId, userId);
  }

  async addPhoto(equipmentId: string, tenantId: string, file: any) {
    const equipment = await this.findById(equipmentId, tenantId);
    return equipmentRepository.addPhoto(equipment.id, tenantId, file);
  }

  async deletePhoto(photoId: string, tenantId: string) {
    const photo = await equipmentRepository.getPhoto(photoId, tenantId);
    if (!photo) throw new AppError(404, "Foto não encontrada", "PHOTO_NOT_FOUND");
    await equipmentRepository.deletePhoto(photoId, tenantId);
    // remove file
    try {
      const filePath = path.join(__dirname, "../../uploads/photos", photo.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch (err) {
      console.error("Erro ao remover foto:", err);
    }
  }

  async addDocument(equipmentId: string, tenantId: string, file: any) {
    const equipment = await this.findById(equipmentId, tenantId);
    return equipmentRepository.addDocument(equipment.id, tenantId, file);
  }

  async deleteDocument(docId: string, tenantId: string) {
    const doc = await equipmentRepository.getDocument(docId, tenantId);
    if (!doc) throw new AppError(404, "Documento não encontrado", "DOCUMENT_NOT_FOUND");
    await equipmentRepository.deleteDocument(docId, tenantId);
    try {
      const filePath = path.join(__dirname, "../../uploads/documents", doc.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch (err) {
      console.error("Erro ao remover documento:", err);
    }
  }

  async getPublicByQR(qrCode: string) {
    const eq = await equipmentRepository.findByQRCode(qrCode);
    if (!eq) throw new AppError(404, "Equipamento não encontrado", "EQUIPMENT_NOT_FOUND");
    return {
      name: eq.name,
      manufacturer: eq.manufacturer,
      model: eq.model,
      serialNumber: eq.serialNumber,
      status: eq.status,
      nextInspection: eq.nextInspection,
      situacao: eq.situacao,
      tenantName: eq.tenant.name,
      clientName: eq.client.razaoSocial || eq.client.name,
      category: eq.category?.name,
    };
  }
}

export const equipmentService = new EquipmentService();