import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CATEGORIES = [
  "Caldeira",
  "Vaso de Pressão",
  "Tubulação",
  "Fluido Térmico",
  "Compressor",
  "Máquina",
  "Equipamento Elétrico",
  "Equipamento Genérico",
];

async function main() {
  const passwordHash = await bcrypt.hash("Senha@123", 12);

  // ===== Tenants base (Fase 2) =====
  console.log("Criando tenants base...");
  const systemTenant = await prisma.tenant.upsert({
    where: { cnpj: "00000000000000" },
    update: {},
    create: {
      name: "SGI System",
      razaoSocial: "SGI System",
      cnpj: "00000000000000",
      email: "system@sgi.local",
      plan: "enterprise",
      status: "ativo",
      isActive: true,
    },
  });

  const tenant1 = await prisma.tenant.upsert({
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

  const tenant2 = await prisma.tenant.upsert({
    where: { cnpj: "98765432000110" },
    update: {},
    create: {
      name: "Segurança Total",
      razaoSocial: "Segurança Total Inspeções S.A.",
      cnpj: "98765432000110",
      email: "contato@segurancatotal.local",
      plan: "free",
      status: "ativo",
      isActive: true,
    },
  });

  // ===== Usuários iniciais =====
  console.log("Criando usuários iniciais...");
  await prisma.user.upsert({
    where: { email: "superadmin@sgi.local" },
    update: {},
    create: {
      tenantId: systemTenant.id,
      name: "Super Admin",
      email: "superadmin@sgi.local",
      password: passwordHash,
      role: "super_admin",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin1@inspetech.local" },
    update: {},
    create: {
      tenantId: tenant1.id,
      name: "Admin InspeTech",
      email: "admin1@inspetech.local",
      password: passwordHash,
      role: "admin",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "tec1@inspetech.local" },
    update: {},
    create: {
      tenantId: tenant1.id,
      name: "Técnico 1",
      email: "tec1@inspetech.local",
      password: passwordHash,
      role: "technician",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "eng1@inspetech.local" },
    update: {},
    create: {
      tenantId: tenant1.id,
      name: "Engenheiro 1",
      email: "eng1@inspetech.local",
      password: passwordHash,
      role: "engineer",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "atd1@inspetech.local" },
    update: {},
    create: {
      tenantId: tenant1.id,
      name: "Atendente 1",
      email: "atd1@inspetech.local",
      password: passwordHash,
      role: "attendant",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "admin2@segurancatotal.local" },
    update: {},
    create: {
      tenantId: tenant2.id,
      name: "Admin Segurança Total",
      email: "admin2@segurancatotal.local",
      password: passwordHash,
      role: "admin",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "tec2@segurancatotal.local" },
    update: {},
    create: {
      tenantId: tenant2.id,
      name: "Técnico 2",
      email: "tec2@segurancatotal.local",
      password: passwordHash,
      role: "technician",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "eng2@segurancatotal.local" },
    update: {},
    create: {
      tenantId: tenant2.id,
      name: "Engenheiro 2",
      email: "eng2@segurancatotal.local",
      password: passwordHash,
      role: "engineer",
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "atd2@segurancatotal.local" },
    update: {},
    create: {
      tenantId: tenant2.id,
      name: "Atendente 2",
      email: "atd2@segurancatotal.local",
      password: passwordHash,
      role: "attendant",
      isActive: true,
    },
  });

  // ===== Categorias =====
  console.log("Criando categorias...");
  const categories: Record<string, any> = {};
  for (const name of CATEGORIES) {
    categories[name] = await prisma.equipmentCategory.upsert({
      where: { id: `cat-${name.toLowerCase().replace(/\s+/g, "-")}` },
      update: {},
      create: { id: `cat-${name.toLowerCase().replace(/\s+/g, "-")}`, name },
    });
  }

  console.log("Criando clientes, unidades e equipamentos para InspeTech...");

  const admin1 = await prisma.user.findFirst({ where: { email: "admin1@inspetech.local" } });
  if (!admin1) throw new Error("Admin da InspeTech não encontrado");

  // ===== Clientes PF (5) =====
  const pfClients = [
    { name: "João Silva Santos", cpf: "111.222.333-96" },
    { name: "Maria Oliveira Costa", cpf: "222.333.444-05" },
    { name: "Pedro Almeida Souza", cpf: "333.444.555-14" },
    { name: "Ana Carolina Pereira", cpf: "444.555.666-23" },
    { name: "Carlos Eduardo Lima", cpf: "555.666.777-32" },
  ];

  const pfIds: string[] = [];
  for (const pf of pfClients) {
    const client = await prisma.client.upsert({
      where: { id: `pf-${pf.cpf.replace(/[^\d]/g, "")}` },
      update: {},
      create: {
        id: `pf-${pf.cpf.replace(/[^\d]/g, "")}`,
        tenantId: tenant1.id,
        type: "pf",
        name: pf.name,
        cpf: pf.cpf.replace(/[^\d]/g, ""),
        email: pf.name.toLowerCase().split(" ").join(".") + "@example.com",
        telefone: "(11) 99999-9999",
        whatsapp: "(11) 99999-9999",
        endereco: {
          cep: "01310-100",
          logradouro: "Av. Paulista",
          numero: "1000",
          bairro: "Bela Vista",
          cidade: "São Paulo",
          uf: "SP",
        },
        createdBy: admin1.id,
      },
    });
    pfIds.push(client.id);
  }

  // ===== Clientes PJ (5) =====
  const pjClients = [
    { razaoSocial: "Metalúrgica Brasil Ltda", nomeFantasia: "MetalBrasil", cnpj: "11.222.333/0001-44" },
    { razaoSocial: "Indústria Química Paulista S.A.", nomeFantasia: "Química Paulista", cnpj: "22.333.444/0001-55" },
    { razaoSocial: "Alimentos São João Ltda", nomeFantasia: "São João Alimentos", cnpj: "33.444.555/0001-66" },
    { razaoSocial: "Energia Renovável do Sul", nomeFantasia: "ERS Energia", cnpj: "44.555.666/0001-77" },
    { razaoSocial: "Farmacêutica Vida Nova Ltda", nomeFantasia: "VidaNova", cnpj: "55.666.777/0001-88" },
  ];

  const pjIds: string[] = [];
  for (const pj of pjClients) {
    const cnpjClean = pj.cnpj.replace(/[^\d]/g, "");
    const client = await prisma.client.upsert({
      where: { id: `pj-${cnpjClean}` },
      update: {},
      create: {
        id: `pj-${cnpjClean}`,
        tenantId: tenant1.id,
        type: "pj",
        name: pj.razaoSocial,
        razaoSocial: pj.razaoSocial,
        nomeFantasia: pj.nomeFantasia,
        cnpj: cnpjClean,
        email: pj.nomeFantasia.toLowerCase().replace(/\s+/g, "") + "@example.com",
        telefone: "(11) 3333-4444",
        whatsapp: "(11) 99999-9999",
        endereco: {
          cep: "01310-100",
          logradouro: "Av. Paulista",
          numero: "1500",
          bairro: "Bela Vista",
          cidade: "São Paulo",
          uf: "SP",
        },
        responsavel: "Diretor Industrial",
        createdBy: admin1.id,
      },
    });
    pjIds.push(client.id);
  }

  const allClientIds = [...pfIds, ...pjIds];

  // ===== Unidades (15) =====
  console.log("Criando 15 unidades...");
  const unitNames = ["Planta 1", "Planta 2", "Galpão A", "Galpão B", "Sede", "Filial Norte", "Filial Sul", "Centro de Distribuição", "Unidade Industrial 1", "Unidade Industrial 2", "Laboratório", "Oficina", "Refinaria", "Fábrica", "Terminal"];
  const units: any[] = [];
  for (let i = 0; i < unitNames.length; i++) {
    const clientId = allClientIds[i % allClientIds.length];
    const unit = await prisma.unit.upsert({
      where: { id: `unit-${i + 1}-${tenant1.id.slice(0, 8)}` },
      update: {},
      create: {
        id: `unit-${i + 1}-${tenant1.id.slice(0, 8)}`,
        tenantId: tenant1.id,
        clientId,
        name: unitNames[i],
        codigo: `U${String(i + 1).padStart(3, "0")}`,
        endereco: {
          cep: "01310-100",
          logradouro: "Av. Industrial",
          numero: String(100 + i * 10),
          bairro: "Centro Industrial",
          cidade: "São Paulo",
          uf: "SP",
        },
        responsavel: "Gerente Local",
        telefone: "(11) 4444-5555",
        email: `${unitNames[i].toLowerCase().replace(/\s+/g, "")}@example.com`,
        createdBy: admin1.id,
      },
    });
    units.push(unit);
  }

  // ===== Equipamentos (30) =====
  console.log("Criando 30 equipamentos...");
  const eqNames = [
    "Caldeira Flamotubular",
    "Vaso de Pressão A",
    "Compressor de Ar Atlas",
    "Tanque de Fluido Térmico",
    "Turbina a Vapor",
    "Tubo de Vapor Principal",
    "Painel Elétrico Principal",
    "Caldeira Aquatubular",
    "Vaso de Pressão B",
    "Compressor de Refrigeração",
    "Máquina CNC 01",
    "Gerador Diesel",
    "Tanque de Armazenamento",
    "Bomba centrífuga",
    "Forno Industrial",
    "Caldeira Aquatubular 2",
    "Vaso de Pressão C",
    "Compressor Parafuso",
    "Trocador de Calor",
    "Máquina CNC 02",
    "Painel de Controle",
    "Transformador 500kVA",
    "Caldeira Mixta",
    "Vaso de Pressão D",
    "Compressor Pistão",
    "Sistema Hidráulico",
    "Máquina Injetora",
    "Painel Solar",
    "Caldeira Elétrica",
    "Vaso de Expansão",
  ];

  for (let i = 0; i < eqNames.length; i++) {
    const clientId = allClientIds[i % allClientIds.length];
    const unit = units[i % units.length];
    const categoryKeys = Object.keys(categories);
    const category = categories[categoryKeys[i % categoryKeys.length]];

    const now = new Date();
    const nextInspection = new Date(now);
    if (i % 3 === 0) nextInspection.setDate(now.getDate() - 30); // vencida
    else if (i % 3 === 1) nextInspection.setDate(now.getDate() + 15); // próxima
    else nextInspection.setDate(now.getDate() + 90); // futura

    const situacao = i % 5 === 0 ? "inativo" : "operando";
    const conservation = ["otimo", "bom", "regular"][i % 3];

    await prisma.equipment.upsert({
      where: { id: `eq-${i + 1}-${tenant1.id.slice(0, 8)}` },
      update: {},
      create: {
        id: `eq-${i + 1}-${tenant1.id.slice(0, 8)}`,
        tenantId: tenant1.id,
        clientId,
        unitId: unit.id,
        categoryId: category.id,
        name: eqNames[i],
        description: `Equipamento ${eqNames[i]} instalado e operacional.`,
        manufacturer: ["Atlas Copco", "Siemens", "ABB", "WEG", "Schneider"][i % 5],
        model: `M-${2020 + (i % 5)}-${i + 1}`,
        serialNumber: `SN${String(100000 + i).padStart(6, "0")}`,
        patrimonio: `PAT-${String(10000 + i)}`,
        yearOfManufacture: 2018 + (i % 7),
        installationDate: new Date(2019, (i % 12), 1),
        capacity: `${100 + i * 10} L`,
        workingPressure: `${5 + (i % 10)} bar`,
        power: `${10 + i * 2} kW`,
        location: `Setor ${String.fromCharCode(65 + (i % 5))}`,
        responsavel: "Técnico Responsável",
        situacao,
        conservationState: conservation,
        technicalNotes: "Equipamento em operação normal conforme última inspeção.",
        nextInspection,
        qrCode: `SGI-DEMO-${String(1000000 + i).padStart(7, "0")}`,
        status: i % 7 === 0 ? "inativo" : "ativo",
        createdBy: admin1.id,
      },
    });
  }

  console.log("\n===== SEED FASE 3 CONCLUÍDO =====");
  console.log(`Tenants: ${await prisma.tenant.count()}`);
  console.log(`Usuários: ${await prisma.user.count()}`);
  console.log(`Categorias: ${await prisma.equipmentCategory.count()}`);
  console.log(`Clientes: ${await prisma.client.count()}`);
  console.log(`Unidades: ${await prisma.unit.count()}`);
  console.log(`Equipamentos: ${await prisma.equipment.count()}`);

  // ===== FASE 4: INSPEÇÕES =====
  console.log("\n===== INICIANDO SEED FASE 4: INSPEÇÕES =====");

  // Inspection Types
  const INSPECTION_TYPE_NAMES = [
    { name: "Inspeção de Caldeira", periodicidade: "12", hasMeasurements: true },
    { name: "Inspeção de Vaso de Pressão", periodicidade: "12", hasMeasurements: true },
    { name: "Inspeção de Tubulação", periodicidade: "12", hasMeasurements: true },
    { name: "Inspeção de Fluido Térmico", periodicidade: "6", hasMeasurements: true },
    { name: "Inspeção de Compressor", periodicidade: "6", hasMeasurements: true },
    { name: "Inspeção de Máquina", periodicidade: "12", hasMeasurements: false },
    { name: "Inspeção de Equipamento Elétrico", periodicidade: "12", hasMeasurements: true },
    { name: "Inspeção Predial", periodicidade: "24", hasMeasurements: false },
    { name: "Inspeção Técnica Genérica", periodicidade: "12", hasMeasurements: false },
  ];

  console.log("Criando tipos de inspeção...");
  const inspectionTypes: Record<string, any> = {};
  for (const t of INSPECTION_TYPE_NAMES) {
    const id = `itype-${t.name.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "")}`;
    inspectionTypes[t.name] = await prisma.inspectionType.upsert({
      where: { id },
      update: {},
      create: {
        id,
        name: t.name,
        periodicidade: t.periodicidade,
        hasMeasurements: t.hasMeasurements,
        description: `Inspeção técnica para ${t.name.toLowerCase()}`,
      },
    });
  }

  // Checklist Templates - one per type with sample sections
  const CHECKLIST_TEMPLATE_SECTIONS = {
    "Inspeção de Caldeira": [
      { key: "visual", title: "Inspeção Visual", order: 1, questions: [
        { key: "estado_externo", text: "Estado externo está adequado?", type: "sim_nao", mandatory: true, generatesNC: true, instruction: "Verificar corrosão, vazamentos visíveis, danos" },
        { key: "pintura", text: "Pintura em estado satisfatório?", type: "sim_nao", mandatory: false, generatesNC: false },
        { key: "suportes", text: "Suportes e fixações íntegras?", type: "sim_nao", mandatory: true, generatesNC: true },
      ]},
      { key: "documentacao", title: "Documentação e Segurança", order: 2, questions: [
        { key: "prsv", text: "Possui PRSV atualizado?", type: "sim_nao", mandatory: true, generatesNC: true },
        { key: "art", text: "Possui ART do responsável técnico?", type: "texto_curto", mandatory: true, generatesNC: false },
      ]},
    ],
    "Inspeção de Vaso de Pressão": [
      { key: "estado", title: "Estado Geral", order: 1, questions: [
        { key: "corrosao", text: "Apresenta sinais de corrosão?", type: "sim_nao", mandatory: true, generatesNC: true, instruction: "Buscar pontos de ferrugem e desprendimento de material" },
        { key: "espessura", text: "Espessura mínima encontrada (mm)", type: "numero", mandatory: true, generatesNC: true },
        { key: "prsv", text: "PRSV válido?", type: "sim_nao", mandatory: true, generatesNC: true },
      ]},
    ],
  };

  console.log("Criando templates de checklist...");
  for (const typeName of Object.keys(CHECKLIST_TEMPLATE_SECTIONS)) {
    const itype = inspectionTypes[typeName];
    if (!itype) continue;
    if (tenant1) {
      const id = `tpl-${itype.id}-${tenant1.id.slice(0, 8)}`;
      await prisma.checklistTemplate.upsert({
        where: { id },
        update: {},
        create: {
          id,
          tenantId: tenant1.id,
          inspectionTypeId: itype.id,
          name: `Template ${typeName}`,
          description: `Template padrão para ${typeName}`,
          isActive: true,
          versions: {
            create: {
              version: 1,
              sections: CHECKLIST_TEMPLATE_SECTIONS[typeName as keyof typeof CHECKLIST_TEMPLATE_SECTIONS] as any,
              isCurrent: true,
            },
          },
        },
      });
    }
  }

  // 20 Inspections
  if (!tenant1) throw new Error("Tenant1 not found");

  const tec1 = await prisma.user.findFirst({ where: { email: "tec1@inspetech.local", tenantId: tenant1.id } });
  const eng1 = await prisma.user.findFirst({ where: { email: "eng1@inspetech.local", tenantId: tenant1.id } });
  const atd1 = await prisma.user.findFirst({ where: { email: "atd1@inspetech.local", tenantId: tenant1.id } });
  if (!tec1 || !eng1 || !atd1) throw new Error(`Users not found: tec1=${!!tec1} eng1=${!!eng1} atd1=${!!atd1}`);

  const equipments = await prisma.equipment.findMany({ where: { tenantId: tenant1.id, deletedAt: null } });
  const clients = await prisma.client.findMany({ where: { tenantId: tenant1.id, deletedAt: null } });
  const unitList = await prisma.unit.findMany({ where: { tenantId: tenant1.id, deletedAt: null } });

  console.log("Criando 20 inspeções...");
  const STATUSES = ["rascunho", "em_andamento", "aguardando_revisao", "em_revisao", "aprovado", "reprovado", "finalizado", "cancelado"];
  const technicians = [tec1, atd1];

  for (let i = 0; i < 20; i++) {
    const status = STATUSES[i % STATUSES.length];
    const tech = technicians[i % 2];
    const equipment = equipments[i % equipments.length];
    const unit = unitList.find((u) => u.id === equipment.unitId);
    const client = clients.find((c) => c.id === equipment.clientId);
    if (!equipment || !client) continue;

    const itypeKeys = Object.keys(inspectionTypes);
    const itype = inspectionTypes[itypeKeys[i % itypeKeys.length]];

    const seq = i + 1;
    const inspectionNumber = `INS-2026-${String(seq).padStart(6, "0")}`;
    const inspDate = new Date();
    inspDate.setDate(inspDate.getDate() - (i * 2));

    try {
      await prisma.inspection.create({
        data: {
          id: `insp-${tenant1.id.slice(0, 8)}-${seq}`,
          tenantId: tenant1.id,
          inspectionNumber,
          inspectionTypeId: itype.id,
          clientId: client.id,
          unitId: unit?.id || null,
          equipmentId: equipment.id,
          inspectionDate: inspDate,
          startTime: "09:00",
          endTime: i % 3 === 0 ? null : "11:30",
          technicianId: tech.id,
          engineerId: status === "rascunho" || status === "cancelado" ? null : eng1.id,
          clientResponsible: "Responsável do Cliente",
          equipmentSituation: "Operando normalmente",
          motivo: "Inspeção periódica de rotina",
          observacoesIniciais: "Equipamento em operação normal no momento da inspeção.",
          periodicidade: "Anual",
          status,
          progress: status === "rascunho" ? Math.min(seq * 5, 50) : 100,
          cancellationReason: status === "cancelado" ? "Equipamento em manutenção" : null,
          nextInspectionDate: status === "finalizado" ? new Date(inspDate.getTime() + 365 * 24 * 3600 * 1000) : null,
          createdBy: tech.id,
          updatedBy: tech.id,
        },
      });
    } catch (e: any) {
      // Ignore duplicates on re-seed
    }
  }

  // Also create inspections for tenant2 (cross-tenant demo)
  const tenant2Seed = tenant2;
  if (tenant2Seed) {
    const admin2 = await prisma.user.findFirst({ where: { email: "admin2@segurancatotal.local", tenantId: tenant2Seed.id } });
    if (admin2) {
      const tec2User = await prisma.user.findFirst({ where: { email: "tec2@segurancatotal.local", tenantId: tenant2Seed.id } });
      if (tec2User) {
      // Create a client for tenant2
      const c2 = await prisma.client.upsert({
        where: { id: `pj-tenant2-client-1` },
        update: {},
        create: {
          id: `pj-tenant2-client-1`,
          tenantId: tenant2Seed.id,
          type: "pj",
          name: "Cliente Segurança Total",
          razaoSocial: "Cliente Segurança Total Ltda",
          cnpj: "11111111000111",
          email: "cliente@st.local",
          createdBy: admin2.id,
        },
      });

      const e2 = await prisma.equipment.upsert({
        where: { id: `eq-tenant2-1` },
        update: {},
        create: {
          id: `eq-tenant2-1`,
          tenantId: tenant2Seed.id,
          clientId: c2.id,
          name: "Equipamento Cliente ST",
          qrCode: `SGI-tenant2-0001`,
          createdBy: admin2.id,
        },
      });

      try {
        await prisma.inspection.create({
          data: {
            tenantId: tenant2Seed.id,
            inspectionTypeId: inspectionTypes["Inspeção de Compressor"].id,
            inspectionNumber: "INS-2026-000021",
            inspectionDate: new Date(),
            technicianId: tec2User.id,
            engineerId: null,
            clientId: c2.id,
            equipmentId: e2.id,
            status: "em_andamento",
            progress: 50,
            motivo: "Inspeção inicial",
            createdBy: tec2User.id,
            updatedBy: tec2User.id,
          },
        });
      } catch {}
      }
    }
  }

  console.log("===== SEED FASE 4 CONCLUÍDO =====");

  // ===== Planos e Subscriptions (Fase 5) =====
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
    for (const tenant of [tenant1, tenant2]) {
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
  }

  // ===== Usuário portal do cliente (Fase 5) =====
  console.log("Criando usuário de portal do cliente...");
  const firstPjClient = await prisma.client.findFirst({
    where: { tenantId: tenant1.id, type: "pj" },
    orderBy: { createdAt: "asc" },
  });

  if (firstPjClient) {
    await prisma.user.upsert({
      where: { email: "portal.cliente@inspetech.local" },
      update: {},
      create: {
        tenantId: tenant1.id,
        clientId: firstPjClient.id,
        name: "Cliente Portal",
        email: "portal.cliente@inspetech.local",
        password: passwordHash,
        role: "client",
        isActive: true,
      },
    });
  }

  console.log(`Planos: ${await prisma.plan.count()}`);
  console.log(`Subscriptions: ${await prisma.subscription.count()}`);
  console.log("===== SEED FASE 5 CONCLUÍDO =====");
  console.log(`Tipos de inspeção: ${await prisma.inspectionType.count()}`);
  console.log(`Templates de checklist: ${await prisma.checklistTemplate.count()}`);
  console.log(`Inspeções: ${await prisma.inspection.count()}`);
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });