import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Senha@123", 12);

  console.log("Criando tenant demo...");
  const tenant = await prisma.tenant.upsert({
    where: { cnpj: "12345678000190" },
    update: {},
    create: {
      name: "InspeTech",
      razaoSocial: "InspeTech Serviços de Inspeção Ltda",
      cnpj: "12345678000190",
      email: "contato@inspetech.local",
      plan: "free",
      status: "ativo",
      isActive: true,
    },
  });

  console.log("Criando usuário admin demo...");
  await prisma.user.upsert({
    where: { email: "admin1@inspetech.local" },
    update: {},
    create: {
      tenantId: tenant.id,
      name: "Admin InspeTech",
      email: "admin1@inspetech.local",
      password: passwordHash,
      role: "admin",
      isActive: true,
    },
  });

  console.log("Criando planos...");
  const plans = [
    { code: "free", name: "Gratuito", description: "Plano inicial para testar o SGI", price: 0, maxUsers: 2, maxClients: 5, maxEquipments: 10, maxInspectionsPerMonth: 20, sortOrder: 1, stripePriceId: null },
    { code: "pro", name: "Profissional", description: "Para empresas em crescimento", price: 199, maxUsers: 10, maxClients: 50, maxEquipments: 200, maxInspectionsPerMonth: 500, sortOrder: 2, stripePriceId: "price_pro_placeholder" },
    { code: "enterprise", name: "Enterprise", description: "Para grandes operações", price: 599, maxUsers: 50, maxClients: 999999, maxEquipments: 999999, maxInspectionsPerMonth: 999999, sortOrder: 3, stripePriceId: "price_enterprise_placeholder" },
  ];

  for (const plan of plans) {
    await prisma.plan.upsert({
      where: { code: plan.code },
      update: {},
      create: plan,
    });
  }

  const freePlan = await prisma.plan.findUnique({ where: { code: "free" } });
  if (freePlan) {
    await prisma.subscription.upsert({
      where: { tenantId: tenant.id },
      update: {},
      create: {
        tenantId: tenant.id,
        planId: freePlan.id,
        status: "active",
      },
    });
  }

  console.log("===== SEED STANDALONE CONCLUÍDO =====");
  console.log(`Tenant: ${tenant.name}`);
  console.log("Login: admin1@inspetech.local / Senha@123");
}

main()
  .catch((e) => {
    console.error("Erro no seed standalone:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
