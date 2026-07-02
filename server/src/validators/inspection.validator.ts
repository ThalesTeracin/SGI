import { z } from "zod";

export const INSPECTION_STATUSES = [
  "rascunho",
  "em_andamento",
  "aguardando_revisao",
  "em_revisao",
  "aprovado",
  "reprovado",
  "finalizado",
  "cancelado",
] as const;

export const CRITICIDADES = ["baixa", "media", "alta", "critica"] as const;
export const IRREGULARITY_CLASSIFICATIONS = [
  "observacao",
  "recomendacao",
  "nao_conformidade",
  "condicao_insegura",
  "risco_critico",
] as const;
export const IRREGULARITY_STATUS = [
  "aberta",
  "em_analise",
  "em_correcao",
  "corrigida",
  "validada",
  "cancelada",
] as const;
export const RECOMMENDATION_PRIORITIES = ["baixa", "normal", "alta", "urgente"] as const;
export const FINAL_STATUS = [
  "aprovado",
  "aprovado_com_ressalvas",
  "reprovado",
  "interditado",
  "aguardando_correcoes",
  "inconclusivo",
] as const;

export const createInspectionSchema = z.object({
  body: z.object({
    inspectionTypeId: z.string().uuid("Tipo de inspeção inválido"),
    clientId: z.string().uuid("Cliente inválido"),
    unitId: z.string().uuid().optional().or(z.literal("")),
    equipmentId: z.string().uuid("Equipamento inválido"),
    inspectionDate: z.string().min(8, "Data inválida"),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    technicianId: z.string().uuid("Técnico inválido"),
    engineerId: z.string().uuid().optional().or(z.literal("")),
    clientResponsible: z.string().optional(),
    equipmentSituation: z.string().optional(),
    motivo: z.string().optional(),
    observacoesIniciais: z.string().optional(),
    periodicidade: z.string().optional(),
    nextInspectionDate: z.string().optional(),
    checklistTemplateId: z.string().uuid().optional().or(z.literal("")),
  }),
});

export const updateInspectionSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    inspectionDate: z.string().optional(),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    engineerId: z.string().uuid().optional().or(z.literal("")),
    clientResponsible: z.string().optional(),
    equipmentSituation: z.string().optional(),
    motivo: z.string().optional(),
    observacoesIniciais: z.string().optional(),
    periodicidade: z.string().optional(),
    nextInspectionDate: z.string().optional(),
  }),
});

export const changeStatusSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    status: z.enum(INSPECTION_STATUSES),
    reason: z.string().optional(),
    notes: z.string().optional(),
  }),
});

export const answerSchema = z.object({
  body: z.object({
    answers: z.array(
      z.object({
        questionKey: z.string(),
        questionText: z.string(),
        questionType: z.string(),
        sectionKey: z.string(),
        sectionTitle: z.string(),
        answerValue: z.string().optional(),
        answerNumeric: z.number().optional(),
        answerDate: z.string().optional(),
        observation: z.string().optional(),
        notApplicable: z.boolean().optional(),
        generatesNC: z.boolean().optional(),
        isMandatory: z.boolean().optional(),
      })
    ),
  }),
});

export const measurementSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    category: z.string().optional(),
    value: z.number().optional(),
    unit: z.string().optional(),
    expectedValue: z.number().optional(),
    minValue: z.number().optional(),
    maxValue: z.number().optional(),
    instrument: z.string().optional(),
    instrumentNumber: z.string().optional(),
    calibrationDate: z.string().optional(),
    calibrationValid: z.string().optional(),
    observation: z.string().optional(),
  }),
});

export const irregularitySchema = z.object({
  body: z.object({
    code: z.string().min(1),
    title: z.string().min(2),
    description: z.string().min(2),
    origin: z.string().optional(),
    sourceKey: z.string().optional(),
    classification: z.enum(IRREGULARITY_CLASSIFICATIONS),
    criticidade: z.enum(CRITICIDADES),
    recomendacao: z.string().optional(),
    prazo: z.string().optional(),
    responsavel: z.string().optional(),
  }),
});

export const recommendationSchema = z.object({
  body: z.object({
    title: z.string().min(2),
    description: z.string().optional(),
    prioridade: z.enum(RECOMMENDATION_PRIORITIES),
    prazo: z.string().optional(),
    responsavel: z.string().optional(),
    irregularityId: z.string().uuid().optional().or(z.literal("")),
    observacoes: z.string().optional(),
  }),
});

export const technicalOpinionSchema = z.object({
  body: z.object({
    summary: z.string().optional(),
    conclusion: z.string().optional(),
    finalStatus: z.enum(FINAL_STATUS),
    recomendacaoGeral: z.string().optional(),
    restricoes: z.string().optional(),
    prazoCorrecao: z.string().optional(),
    requiresNewInspection: z.boolean().optional(),
    responsavel: z.string().optional(),
    registroProfissional: z.string().optional(),
  }),
});

export const createChecklistTemplateSchema = z.object({
  body: z.object({
    inspectionTypeId: z.string().uuid(),
    name: z.string().min(2),
    description: z.string().optional(),
    sections: z.any(),
  }),
});
