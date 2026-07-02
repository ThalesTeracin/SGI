import { Request, Response } from "express";
import { inspectionService } from "../services/inspection.service";
import { inspectionTypeRepository } from "../repositories/inspection-type.repository";
import { checklistTemplateRepository } from "../repositories/checklist-template.repository";

function getTenantId(req: Request): string {
  return (req as any).tenantId;
}

function getUserId(req: Request): string {
  return (req as any).user.userId;
}

function getUserRole(req: Request): string {
  return (req as any).user.role;
}

export class InspectionController {
  async create(req: Request, res: Response): Promise<void> {
    const inspection = await inspectionService.create(
      { ...req.body, tenantId: getTenantId(req) },
      getUserId(req)
    );
    res.status(201).json({ success: true, data: inspection });
  }

  async findAll(req: Request, res: Response): Promise<void> {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const filters = {
      clientId: req.query.clientId as string,
      equipmentId: req.query.equipmentId as string,
      status: req.query.status as string,
      inspectionTypeId: req.query.inspectionTypeId as string,
      technicianId: req.query.technicianId as string,
      engineerId: req.query.engineerId as string,
      dateFrom: req.query.dateFrom as string,
      dateTo: req.query.dateTo as string,
      search: req.query.search as string,
    };
    Object.keys(filters).forEach((k) => !filters[k as keyof typeof filters] && delete (filters as any)[k]);
    const result = await inspectionService.findAll(getTenantId(req), { page, limit }, filters);
    res.json({ success: true, data: result.data, meta: result.meta });
  }

  async findById(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const inspection = await inspectionService.findById(id, getTenantId(req));
    res.json({ success: true, data: inspection });
  }

  async update(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const inspection = await inspectionService.update(id, getTenantId(req), req.body, getUserId(req));
    res.json({ success: true, data: inspection });
  }

  async changeStatus(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const { status, reason, notes } = req.body;
    const inspection = await inspectionService.changeStatus(
      id,
      getTenantId(req),
      status,
      getUserId(req),
      getUserRole(req),
      reason,
      notes
    );
    res.json({ success: true, data: inspection });
  }

  async saveAnswers(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const inspection = await inspectionService.saveAnswers(
      id,
      getTenantId(req),
      req.body.answers || [],
      getUserId(req)
    );
    res.json({ success: true, data: inspection });
  }

  async addMeasurement(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const m = await inspectionService.addMeasurement(id, getTenantId(req), req.body, getUserId(req));
    res.status(201).json({ success: true, data: m });
  }

  async listMeasurements(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const items = await inspectionService.listMeasurements(id, getTenantId(req));
    res.json({ success: true, data: items });
  }

  async addIrregularity(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const m = await inspectionService.addIrregularity(id, getTenantId(req), req.body, getUserId(req));
    res.status(201).json({ success: true, data: m });
  }

  async listIrregularities(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const items = await inspectionService.listIrregularities(id, getTenantId(req));
    res.json({ success: true, data: items });
  }

  async addRecommendation(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const m = await inspectionService.addRecommendation(id, getTenantId(req), req.body, getUserId(req));
    res.status(201).json({ success: true, data: m });
  }

  async listRecommendations(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const items = await inspectionService.listRecommendations(id, getTenantId(req));
    res.json({ success: true, data: items });
  }

  async saveTechnicalOpinion(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const op = await inspectionService.saveTechnicalOpinion(
      id,
      getTenantId(req),
      req.body,
      getUserId(req),
      getUserRole(req)
    );
    res.json({ success: true, data: op });
  }

  async delete(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    await inspectionService.softDelete(id, getTenantId(req), getUserId(req), getUserRole(req));
    res.json({ success: true, message: "Inspeção cancelada" });
  }

  async addPhoto(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const photo = await inspectionService.addPhoto(id, getTenantId(req), {
      filename: req.file!.filename,
      originalName: req.file!.originalname,
      mimetype: req.file!.mimetype,
      size: req.file!.size,
      legenda: req.body.legenda,
    });
    res.status(201).json({ success: true, data: photo });
  }

  async deletePhoto(req: Request, res: Response): Promise<void> {
    const photoId = req.params.photoId as string;
    await inspectionService.deletePhoto(photoId, getTenantId(req));
    res.json({ success: true, message: "Foto removida" });
  }

  async addAttachment(req: Request, res: Response): Promise<void> {
    const id = req.params.id as string;
    const attachment = await inspectionService.addAttachment(id, getTenantId(req), {
      filename: req.file!.filename,
      originalName: req.file!.originalname,
      mimetype: req.file!.mimetype,
      size: req.file!.size,
      tipo: req.body.tipo,
      descricao: req.body.descricao,
    });
    res.status(201).json({ success: true, data: attachment });
  }

  async deleteAttachment(req: Request, res: Response): Promise<void> {
    const attachmentId = req.params.attachmentId as string;
    await inspectionService.deleteAttachment(attachmentId, getTenantId(req));
    res.json({ success: true, message: "Anexo removido" });
  }
}

export class InspectionTypeController {
  async findAll(_req: Request, res: Response): Promise<void> {
    const types = await inspectionTypeRepository.findAll();
    res.json({ success: true, data: types });
  }
}

export class ChecklistTemplateController {
  async findAll(req: Request, res: Response): Promise<void> {
    const items = await checklistTemplateRepository.findAll(getTenantId(req), req.query.inspectionTypeId as string);
    res.json({ success: true, data: items });
  }

  async findById(req: Request, res: Response): Promise<void> {
    const t = await checklistTemplateRepository.findById(req.params.id as string, getTenantId(req));
    if (!t) {
      res.status(404).json({ error: "Not Found", message: "Template não encontrado" });
      return;
    }
    res.json({ success: true, data: t });
  }
}

export const inspectionController = new InspectionController();
export const inspectionTypeController = new InspectionTypeController();
export const checklistTemplateController = new ChecklistTemplateController();