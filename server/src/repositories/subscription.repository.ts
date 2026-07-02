import prisma from "../config/prisma";

export class SubscriptionRepository {
  async findByTenantId(tenantId: string) {
    return prisma.subscription.findUnique({
      where: { tenantId },
      include: { plan: true },
    });
  }

  async create(data: {
    tenantId: string;
    planId: string;
    status?: string;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    trialEndsAt?: Date;
  }) {
    return prisma.subscription.create({
      data: {
        tenantId: data.tenantId,
        planId: data.planId,
        status: data.status || "trialing",
        stripeCustomerId: data.stripeCustomerId,
        stripeSubscriptionId: data.stripeSubscriptionId,
        trialEndsAt: data.trialEndsAt,
      },
      include: { plan: true },
    });
  }

  async update(tenantId: string, data: any) {
    return prisma.subscription.update({
      where: { tenantId },
      data,
      include: { plan: true },
    });
  }

  async upsert(tenantId: string, data: any) {
    return prisma.subscription.upsert({
      where: { tenantId },
      update: data,
      create: { tenantId, planId: data.planId || "", ...data },
      include: { plan: true },
    });
  }
}

export const subscriptionRepository = new SubscriptionRepository();
