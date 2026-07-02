import { Request, Response } from "express";
import { subscriptionService } from "../services/subscription.service";
import { billingService } from "../services/billing.service";

function getTenantId(req: Request): string {
  return (req as any).tenantId;
}

export class BillingController {
  async listPlans(_req: Request, res: Response): Promise<void> {
    const plans = await subscriptionService.findPlans();
    res.json({ success: true, data: plans });
  }

  async getSubscription(req: Request, res: Response): Promise<void> {
    const subscription = await subscriptionService.getTenantSubscription(getTenantId(req));
    res.json({ success: true, data: subscription });
  }

  async getUsage(req: Request, res: Response): Promise<void> {
    const tenantId = getTenantId(req);
    const [limits, usage] = await Promise.all([
      subscriptionService.getTenantLimits(tenantId),
      subscriptionService.getTenantUsage(tenantId),
    ]);
    res.json({ success: true, data: { limits, usage } });
  }

  async createCheckout(req: Request, res: Response): Promise<void> {
    const tenantId = getTenantId(req);
    const { planId } = req.body;
    const session = await billingService.createCheckoutSession(tenantId, planId);
    res.json({ success: true, data: session });
  }

  async webhook(req: Request, res: Response): Promise<void> {
    const signature = req.headers["stripe-signature"] as string;
    const result = await billingService.handleWebhookEvent(signature, req.body);
    res.json({ success: true, ...result });
  }
}

export const billingController = new BillingController();
