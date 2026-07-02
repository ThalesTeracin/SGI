import Stripe from "stripe";
import { env } from "../config/env";
import { planRepository } from "../repositories/plan.repository";
import { subscriptionRepository } from "../repositories/subscription.repository";
import { AppError } from "../middleware/error.middleware";
import prisma from "../config/prisma";

const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: "2024-12-18.acacia" as any })
  : null;

export class BillingService {
  private isEnabled() {
    return !!stripe;
  }

  async createCheckoutSession(tenantId: string, planId: string) {
    const plan = await planRepository.findById(planId);
    if (!plan) throw new AppError(404, "Plano não encontrado", "PLAN_NOT_FOUND");

    // Dev fallback without Stripe
    if (!this.isEnabled() || plan.price === 0) {
      await subscriptionRepository.upsert(tenantId, {
        planId: plan.id,
        status: "active",
      });
      await prisma.tenant.update({ where: { id: tenantId }, data: { plan: plan.code } });
      return { url: `${env.FRONTEND_URL}/billing/success`, mode: "simulation" };
    }

    if (!plan.stripePriceId) {
      throw new AppError(400, "Plano sem preço configurado no Stripe", "PLAN_NO_PRICE");
    }

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
    if (!tenant) throw new AppError(404, "Tenant não encontrado", "TENANT_NOT_FOUND");

    let customerId = "";
    const existing = await subscriptionRepository.findByTenantId(tenantId);
    if (existing?.stripeCustomerId) {
      customerId = existing.stripeCustomerId;
    } else {
      const customer = await stripe!.customers.create({
        name: tenant.name,
        email: tenant.email || undefined,
      });
      customerId = customer.id;
    }

    const session = await stripe!.checkout.sessions.create({
      customer: customerId,
      line_items: [{ price: plan.stripePriceId, quantity: 1 }],
      mode: "subscription",
      success_url: `${env.FRONTEND_URL}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.FRONTEND_URL}/billing`,
      metadata: { tenantId, planId },
      subscription_data: { metadata: { tenantId, planId } },
    });

    return { url: session.url, mode: "stripe" };
  }

  async handleWebhookEvent(signature: string, payload: Buffer | string) {
    if (!this.isEnabled() || !env.STRIPE_WEBHOOK_SECRET) {
      throw new AppError(400, "Stripe não configurado", "STRIPE_NOT_CONFIGURED");
    }

    let event: Stripe.Event;
    try {
      event = stripe!.webhooks.constructEvent(payload, signature, env.STRIPE_WEBHOOK_SECRET);
    } catch (err: any) {
      throw new AppError(400, `Webhook invalid: ${err.message}`, "INVALID_WEBHOOK_SIGNATURE");
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const tenantId = session.metadata?.tenantId;
      const planId = session.metadata?.planId;
      const customerId = session.customer as string;
      const subscriptionId = session.subscription as string;

      if (tenantId && planId) {
        await subscriptionRepository.upsert(tenantId, {
          planId,
          status: "active",
          stripeCustomerId: customerId,
          stripeSubscriptionId: subscriptionId,
        });
        const plan = await planRepository.findById(planId);
        if (plan) {
          await prisma.tenant.update({ where: { id: tenantId }, data: { plan: plan.code } });
        }
      }
    }

    if (event.type === "invoice.payment_succeeded") {
      const invoice = event.data.object as Stripe.Invoice;
      const subscriptionId = (invoice as any).subscription as string;
      if (subscriptionId) {
        const sub = await subscriptionRepository.findByTenantId(
          await this.findTenantByStripeSubscription(subscriptionId)
        );
        if (sub) {
          await subscriptionRepository.update(sub.tenantId, {
            status: "active",
            currentPeriodStart: new Date((invoice.period_start || 0) * 1000),
            currentPeriodEnd: new Date((invoice.period_end || 0) * 1000),
          });
        }
      }
    }

    if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      const tenantId = await this.findTenantByStripeSubscription(subscription.id);
      await subscriptionRepository.update(tenantId, { status: "canceled" });
      await prisma.tenant.update({ where: { id: tenantId }, data: { plan: "free" } });
    }

    return { received: true, type: event.type };
  }

  private async findTenantByStripeSubscription(stripeSubscriptionId: string): Promise<string> {
    const sub = await prisma.subscription.findFirst({
      where: { stripeSubscriptionId },
    });
    if (!sub) throw new AppError(404, "Assinatura não encontrada", "SUBSCRIPTION_NOT_FOUND");
    return sub.tenantId;
  }
}

export const billingService = new BillingService();
