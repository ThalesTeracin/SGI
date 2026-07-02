import Stripe from "stripe";
import { env } from "../config/env";
import prisma from "../config/prisma";
import { AppError } from "../middleware/error.middleware";
import { tenantRepository } from "../repositories/tenant.repository";
import { userRepository } from "../repositories/user.repository";
import { subscriptionRepository } from "../repositories/subscription.repository";
import { planRepository } from "../repositories/plan.repository";
import { sendEmail, generateWelcomeEmail } from "../utils/email";
import { hashPassword } from "../utils/hash";
import { generateAccessToken } from "../utils/jwt";
import { refreshTokenRepository } from "../repositories/refresh-token.repository";
import type { PublicSignupInput } from "../validators/public.validator";

const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: "2024-12-18.acacia" as any })
  : null;

export class PublicService {
  async signup(input: PublicSignupInput) {
    const {
      companyName,
      companyEmail,
      cnpj,
      phone,
      adminName,
      adminEmail,
      adminPassword,
      planCode,
    } = input;

    // Validate uniqueness
    const existingUser = await userRepository.findByEmail(adminEmail);
    if (existingUser) {
      throw new AppError(409, "E-mail já cadastrado", "EMAIL_ALREADY_EXISTS");
    }

    if (cnpj) {
      const existingTenant = await tenantRepository.findByCnpj(cnpj);
      if (existingTenant) {
        throw new AppError(409, "CNPJ já cadastrado", "CNPJ_ALREADY_EXISTS");
      }
    }

    const existingTenantEmail = await tenantRepository.findByEmail(companyEmail);
    if (existingTenantEmail) {
      throw new AppError(409, "E-mail da empresa já cadastrado", "COMPANY_EMAIL_ALREADY_EXISTS");
    }

    // Find plan
    const plan = await planRepository.findByCode(planCode);
    if (!plan || !plan.isPublic) {
      throw new AppError(400, "Plano não encontrado", "PLAN_NOT_FOUND");
    }

    // Create tenant and admin in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: companyName,
          email: companyEmail.toLowerCase(),
          cnpj: cnpj?.replace(/[^\d]/g, "") || null,
          telefone: phone || null,
          plan: plan.code,
          status: "ativo",
          isActive: true,
        },
      });

      const adminPasswordHash = await hashPassword(adminPassword);

      const admin = await tx.user.create({
        data: {
          tenantId: tenant.id,
          name: adminName,
          email: adminEmail.toLowerCase(),
          password: adminPasswordHash,
          role: "admin",
          isActive: true,
        },
      });

      const subscription = await tx.subscription.create({
        data: {
          tenantId: tenant.id,
          planId: plan.id,
          status: plan.price === 0 ? "active" : "trialing",
        },
      });

      return { tenant, admin, subscription };
    });

    let stripeCustomerId: string | undefined;
    let checkoutUrl: string | null = null;

    if (stripe) {
      try {
        const customer = await stripe.customers.create({
          name: companyName,
          email: companyEmail.toLowerCase(),
          metadata: { tenantId: result.tenant.id },
        });
        stripeCustomerId = customer.id;
        await subscriptionRepository.update(result.tenant.id, { stripeCustomerId });

        // Create Stripe checkout for paid plans
        if (plan.price > 0 && plan.stripePriceId && !plan.stripePriceId.includes("placeholder")) {
          const session = await stripe.checkout.sessions.create({
            customer: customer.id,
            line_items: [{ price: plan.stripePriceId, quantity: 1 }],
            mode: "subscription",
            success_url: `${env.FRONTEND_URL}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${env.FRONTEND_URL}/billing`,
            metadata: { tenantId: result.tenant.id, planId: plan.id },
            subscription_data: { metadata: { tenantId: result.tenant.id, planId: plan.id } },
          });
          checkoutUrl = session.url;
        }
      } catch (err) {
        console.error("[PublicService] Stripe operation failed:", err);
      }
    }

    // Send welcome email (best effort)
    try {
      const { subject, html, text } = generateWelcomeEmail(adminName, companyName, plan.name);
      await sendEmail({ to: adminEmail, subject, html, text });
    } catch (err) {
      console.error("[PublicService] Welcome email failed:", err);
    }

    // Generate tokens and auto-login
    const accessToken = generateAccessToken({
      userId: result.admin.id,
      tenantId: result.tenant.id,
      email: result.admin.email,
      role: result.admin.role,
      isSuperAdmin: false,
    });

    const refreshTokenValue = refreshTokenRepository.generateToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await refreshTokenRepository.create(result.admin.id, expiresAt, refreshTokenValue);

    return {
      user: {
        id: result.admin.id,
        name: result.admin.name,
        email: result.admin.email,
        role: result.admin.role,
        tenantId: result.tenant.id,
        tenantName: result.tenant.name,
        isSuperAdmin: false,
      },
      accessToken,
      refreshToken: refreshTokenValue,
      tenant: {
        id: result.tenant.id,
        name: result.tenant.name,
        plan: plan.code,
      },
      checkoutUrl,
      requiresPayment: plan.price > 0 && !checkoutUrl && !plan.stripePriceId,
    };
  }

  async listPublicPlans() {
    return planRepository.findPublic();
  }
}

export const publicService = new PublicService();
