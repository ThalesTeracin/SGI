/**
 * Setup Stripe products and prices for SGI.
 *
 * Usage:
 *   STRIPE_SECRET_KEY=sk_live_xxx npx tsx scripts/setup-stripe.ts
 *
 * This script creates products/prices in Stripe and updates the local database
 * with the resulting stripePriceId values.
 */
import Stripe from "stripe";
import dotenv from "dotenv";
import path from "path";
import prisma from "../src/config/prisma";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;

if (!STRIPE_SECRET_KEY) {
  console.error("STRIPE_SECRET_KEY is required");
  process.exit(1);
}

const stripe = new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2024-12-18.acacia" as any });

const PLANS = [
  {
    code: "pro",
    name: "SGI Profissional",
    description: "Para empresas de inspeção em crescimento",
    unitAmount: 19900, // cents (R$ 199,00)
    interval: "month" as const,
  },
  {
    code: "enterprise",
    name: "SGI Empresarial",
    description: "Para grandes operações de inspeção",
    unitAmount: 59900, // cents (R$ 599,00)
    interval: "month" as const,
  },
];

async function main() {
  console.log("Setting up Stripe products and prices...\n");

  for (const plan of PLANS) {
    const product = await stripe.products.create({
      name: plan.name,
      description: plan.description,
      metadata: { planCode: plan.code },
    });

    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.unitAmount,
      currency: "brl",
      recurring: { interval: plan.interval },
      metadata: { planCode: plan.code },
    });

    await prisma.plan.updateMany({
      where: { code: plan.code },
      data: { stripePriceId: price.id },
    });

    console.log(`✅ ${plan.name}`);
    console.log(`   Product ID: ${product.id}`);
    console.log(`   Price ID:   ${price.id}`);
    console.log(`   Amount:     R$ ${(plan.unitAmount / 100).toFixed(2)}/${plan.interval}\n`);
  }

  console.log("Database updated with stripePriceId values.");
  console.log("\nNext steps:");
  console.log("1. Copy STRIPE_WEBHOOK_SECRET after running stripe listen --forward-to localhost:3001/api/billing/webhook");
  console.log("2. In production, configure webhook endpoint: https://yourdomain.com/api/billing/webhook");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
