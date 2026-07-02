import { Request, Response } from "express";
import { clientService } from "../services/client.service";
import { unitService } from "../services/unit.service";
import { equipmentService } from "../services/equipment.service";
import { equipmentCategoryRepository } from "../repositories/equipment-category.repository";

function getTenantId(req: Request): string {
  return (req as any).tenantId;
}

function getUserId(req: Request): string {
  return (req as any).user.userId;
}

export class ClientController {
  async createPF(req: Request, res: Response): Promise<void> {
    const client = await clientService.createPF({
      ...req.body,
      tenantId: getTenantId(req),
      createdBy: getUserId(req),
    });
    res.status(201).json({ success: true, data: client });
  }

  async createPJ(req: Request, res: Response): Promise<void> {
    const client = await clientService.createPJ({
      ...req.body,
      tenantId: getTenantId(req),
      createdBy: getUserId(req),
    });
    res.status(201).json({ success: true, data: client });
  }

  async findAll(req: Request, res: Response): Promise<void> {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const filters = {
      type: req.query.type as string,
      status: req.query.status as string,
      search: req.query.search as string,
    };
    const result = await clientService.findAll(getTenantId(req), { page, limit }, filters);
    res.json({ success: true, data: result.data, meta: result.meta });
  }

  async findById(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const client = await clientService.findById(id, getTenantId(req));
    res.json({ success: true, data: client });
  }

  async update(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const client = await clientService.update(id, getTenantId(req), {
      ...req.body,
      updatedBy: getUserId(req),
    });
    res.json({ success: true, data: client });
  }

  async delete(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    await clientService.softDelete(id, getTenantId(req), getUserId(req));
    res.json({ success: true, message: "Cliente excluído com sucesso" });
  }

  async restore(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const client = await clientService.restore(id, getTenantId(req), getUserId(req));
    res.json({ success: true, data: client });
  }
}

export class CategoryController {
  async findAll(_req: Request, res: Response): Promise<void> {
    const categories = await equipmentCategoryRepository.findAll();
    res.json({ success: true, data: categories });
  }
}

export class UnitController {
  async create(req: Request, res: Response): Promise<void> {
    const unit = await unitService.create({
      ...req.body,
      tenantId: getTenantId(req),
      createdBy: getUserId(req),
    });
    res.status(201).json({ success: true, data: unit });
  }

  async findAll(req: Request, res: Response): Promise<void> {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const filters = {
      clientId: req.query.clientId as string,
      status: req.query.status as string,
      search: req.query.search as string,
    };
    const result = await unitService.findAll(getTenantId(req), { page, limit }, filters);
    res.json({ success: true, data: result.data, meta: result.meta });
  }

  async findById(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const unit = await unitService.findById(id, getTenantId(req));
    res.json({ success: true, data: unit });
  }

  async update(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const unit = await unitService.update(id, getTenantId(req), {
      ...req.body,
      updatedBy: getUserId(req),
    });
    res.json({ success: true, data: unit });
  }

  async delete(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    await unitService.softDelete(id, getTenantId(req), getUserId(req));
    res.json({ success: true, message: "Unidade excluída com sucesso" });
  }

  async restore(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const unit = await unitService.restore(id, getTenantId(req), getUserId(req));
    res.json({ success: true, data: unit });
  }
}

export class EquipmentController {
  async create(req: Request, res: Response): Promise<void> {
    const equipment = await equipmentService.create({
      ...req.body,
      tenantId: getTenantId(req),
      createdBy: getUserId(req),
    });
    res.status(201).json({ success: true, data: equipment });
  }

  async findAll(req: Request, res: Response): Promise<void> {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const filters: any = {
      clientId: req.query.clientId as string,
      unitId: req.query.unitId as string,
      categoryId: req.query.categoryId as string,
      status: req.query.status as string,
      search: req.query.search as string,
    };
    Object.keys(filters).forEach((k) => !filters[k] && delete filters[k]);
    const result = await equipmentService.findAll(getTenantId(req), { page, limit }, filters);
    res.json({ success: true, data: result.data, meta: result.meta });
  }

  async findById(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const equipment = await equipmentService.findById(id, getTenantId(req));
    res.json({ success: true, data: equipment });
  }

  async update(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const equipment = await equipmentService.update(id, getTenantId(req), {
      ...req.body,
      updatedBy: getUserId(req),
    });
    res.json({ success: true, data: equipment });
  }

  async delete(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    await equipmentService.softDelete(id, getTenantId(req), getUserId(req));
    res.json({ success: true, message: "Equipamento excluído com sucesso" });
  }

  async restore(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const equipment = await equipmentService.restore(id, getTenantId(req), getUserId(req));
    res.json({ success: true, data: equipment });
  }

  async getPublicByQR(req: Request, res: Response): Promise<void> {
    const qrCode = req.params.qrCode as string;
    const data = await equipmentService.getPublicByQR(qrCode);
    res.json({ success: true, data });
  }

  async addPhoto(req: Request, res: Response): Promise<void> {
    if (!req.file) throw new Error("Arquivo não enviado");
    const id = req.params.id as string;
    const photo = await equipmentService.addPhoto(id, getTenantId(req), {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });
    res.status(201).json({ success: true, data: photo });
  }

  async deletePhoto(req: Request, res: Response): Promise<void> {
    const photoId = req.params.photoId as string;
    await equipmentService.deletePhoto(photoId, getTenantId(req));
    res.json({ success: true, message: "Foto removida com sucesso" });
  }

  async addDocument(req: Request, res: Response): Promise<void> {
    if (!req.file) throw new Error("Arquivo não enviado");
    const id = req.params.id as string;
    const doc = await equipmentService.addDocument(id, getTenantId(req), {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });
    res.status(201).json({ success: true, data: doc });
  }

  async deleteDocument(req: Request, res: Response): Promise<void> {
    const docId = req.params.docId as string;
    await equipmentService.deleteDocument(docId, getTenantId(req));
    res.json({ success: true, message: "Documento removido com sucesso" });
  }
}

export const clientController = new ClientController();
export const unitController = new UnitController();
export const equipmentController = new EquipmentController();
export const categoryController = new CategoryController();