import { AppError } from "../middleware/error.middleware";
import prisma from "../config/prisma";
import { planRepository } from "../repositories/plan.repository";
import { subscriptionRepository } from "../repositories/subscription.repository";

export interface TenantLimits {
  maxUsers: number;
  maxClients: number;
  maxEquipments: number;
  maxInspectionsPerMonth: number;
}

export class SubscriptionService {
  async findPlans() {
    return planRepository.findAll();
  }

  async getTenantSubscription(tenantId: string) {
    return subscriptionRepository.findByTenantId(tenantId);
  }

  async getTenantLimits(tenantId: string): Promise<TenantLimits> {
    const subscription = await subscriptionRepository.findByTenantId(tenantId);

    if (subscription?.plan) {
      return {
        maxUsers: subscription.plan.maxUsers,
        maxClients: subscription.plan.maxClients,
        maxEquipments: subscription.plan.maxEquipments,
        maxInspectionsPerMonth: subscription.plan.maxInspectionsPerMonth,
      };
    }

    // Fallback to legacy tenant.plan field or free defaults
    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
    if (tenant?.plan === "free") {
      return { maxUsers: 2, maxClients: 5, maxEquipments: 10, maxInspectionsPerMonth: 20 };
    }

    return { maxUsers: 2, maxClients: 5, maxEquipments: 10, maxInspectionsPerMonth: 20 };
  }

  async getTenantUsage(tenantId: string) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [usersCount, clientsCount, equipmentsCount, inspectionsThisMonth] = await Promise.all([
      prisma.user.count({ where: { tenantId, deletedAt: null } }),
      prisma.client.count({ where: { tenantId, deletedAt: null } }),
      prisma.equipment.count({ where: { tenantId, deletedAt: null } }),
      prisma.inspection.count({
        where: {
          tenantId,
          deletedAt: null,
          createdAt: { gte: startOfMonth },
        },
      }),
    ]);

    return {
      users: usersCount,
      clients: clientsCount,
      equipments: equipmentsCount,
      inspectionsThisMonth,
    };
  }

  async checkLimit(tenantId: string, resource: keyof TenantLimits) {
    const limits = await this.getTenantLimits(tenantId);
    const usage = await this.getTenantUsage(tenantId);

    const map: Record<keyof TenantLimits, keyof typeof usage> = {
      maxUsers: "users",
      maxClients: "clients",
      maxEquipments: "equipments",
      maxInspectionsPerMonth: "inspectionsThisMonth",
    };

    const limit = limits[resource];
    const used = usage[map[resource]];

    if (used >= limit) {
      throw new AppError(
        403,
        `Limite do plano atingido (${used}/${limit}). Faça upgrade para continuar.`,
        "PLAN_LIMIT_REACHED"
      );
    }

    return { limit, used, remaining: Math.max(0, limit - used) };
  }

  async subscribeTenant(tenantId: string, planId: string) {
    const plan = await planRepository.findById(planId);
    if (!plan) throw new AppError(404, "Plano não encontrado", "PLAN_NOT_FOUND");

    const subscription = await subscriptionRepository.upsert(tenantId, {
      planId: plan.id,
      status: plan.price === 0 ? "active" : "trialing",
      trialEndsAt: plan.price === 0 ? null : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });

    await prisma.tenant.update({
      where: { id: tenantId },
      data: { plan: plan.code },
    });

    return subscription;
  }
}

export const subscriptionService = new SubscriptionService();
