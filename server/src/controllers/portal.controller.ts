import { Request, Response } from "express";
import { portalService } from "../services/portal.service";

function getUser(req: Request) {
  return (req as any).user;
}

export class PortalController {
  async dashboard(req: Request, res: Response): Promise<void> {
    const user = getUser(req);
    const data = await portalService.getDashboard(user.userId, user.tenantId);
    res.json({ success: true, data });
  }

  async listInspections(req: Request, res: Response): Promise<void> {
    const user = getUser(req);
    const data = await portalService.listInspections(user.userId, user.tenantId);
    res.json({ success: true, data });
  }

  async getInspection(req: Request, res: Response): Promise<void> {
    const user = getUser(req);
    const data = await portalService.getInspection(user.userId, user.tenantId, req.params.id as string);
    res.json({ success: true, data });
  }

  async listEquipments(req: Request, res: Response): Promise<void> {
    const user = getUser(req);
    const data = await portalService.listEquipments(user.userId, user.tenantId);
    res.json({ success: true, data });
  }
}

export const portalController = new PortalController();
