import { Request, Response, NextFunction } from "express";
import { subscriptionService, TenantLimits } from "../services/subscription.service";

export function checkTenantLimit(resource: keyof TenantLimits) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenantId = (req as any).tenantId;
      await subscriptionService.checkLimit(tenantId, resource);
      next();
    } catch (err) {
      next(err);
    }
  };
}
