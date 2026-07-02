import { z } from "zod";

const enderecoSchema = z.object({
  cep: z.string().optional(),
  logradouro: z.string().optional(),
  numero: z.string().optional(),
  complemento: z.string().optional(),
  bairro: z.string().optional(),
  cidade: z.string().optional(),
  uf: z.string().length(2, "UF deve ter 2 caracteres").optional(),
});

export const createClientPF = z.object({
  body: z.object({
    name: z.string().min(3, "Nome deve ter no mínimo 3 caracteres"),
    cpf: z.string().min(14, "CPF inválido"),
    rg: z.string().optional(),
    birthDate: z.string().optional(),
    email: z.string().email("E-mail inválido").optional().or(z.literal("")),
    telefone: z.string().optional(),
    whatsapp: z.string().optional(),
    endereco: enderecoSchema.optional(),
    observacoes: z.string().optional(),
  }),
});

export const createClientPJ = z.object({
  body: z.object({
    razaoSocial: z.string().min(3, "Razão social deve ter no mínimo 3 caracteres"),
    nomeFantasia: z.string().optional(),
    cnpj: z.string().min(18, "CNPJ inválido"),
    ie: z.string().optional(),
    responsavel: z.string().optional(),
    email: z.string().email("E-mail inválido").optional().or(z.literal("")),
    telefone: z.string().optional(),
    whatsapp: z.string().optional(),
    endereco: enderecoSchema.optional(),
    observacoes: z.string().optional(),
  }),
});

export const updateClientPF = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    name: z.string().min(3).optional(),
    cpf: z.string().min(14).optional(),
    rg: z.string().optional(),
    birthDate: z.string().optional(),
    email: z.string().email().optional().or(z.literal("")),
    telefone: z.string().optional(),
    whatsapp: z.string().optional(),
    endereco: enderecoSchema.optional(),
    observacoes: z.string().optional(),
    status: z.enum(["ativo", "inativo"]).optional(),
  }),
});

export const updateClientPJ = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    razaoSocial: z.string().min(3).optional(),
    nomeFantasia: z.string().optional(),
    cnpj: z.string().min(18).optional(),
    ie: z.string().optional(),
    responsavel: z.string().optional(),
    email: z.string().email().optional().or(z.literal("")),
    telefone: z.string().optional(),
    whatsapp: z.string().optional(),
    endereco: enderecoSchema.optional(),
    observacoes: z.string().optional(),
    status: z.enum(["ativo", "inativo"]).optional(),
  }),
});

export const createUnitSchema = z.object({
  body: z.object({
    clientId: z.string().uuid("Cliente inválido"),
    name: z.string().min(2, "Nome da unidade deve ter no mínimo 2 caracteres"),
    codigo: z.string().optional(),
    endereco: enderecoSchema.optional(),
    responsavel: z.string().optional(),
    telefone: z.string().optional(),
    email: z.string().email().optional().or(z.literal("")),
    observacoes: z.string().optional(),
  }),
});

export const updateUnitSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    name: z.string().min(2).optional(),
    codigo: z.string().optional(),
    endereco: enderecoSchema.optional(),
    responsavel: z.string().optional(),
    telefone: z.string().optional(),
    email: z.string().email().optional().or(z.literal("")),
    observacoes: z.string().optional(),
    status: z.enum(["ativo", "inativo"]).optional(),
  }),
});

export const createEquipmentSchema = z.object({
  body: z.object({
    clientId: z.string().uuid("Cliente inválido"),
    unitId: z.string().uuid().optional().or(z.literal("")),
    categoryId: z.string().uuid().optional().or(z.literal("")),
    name: z.string().min(2, "Nome do equipamento deve ter no mínimo 2 caracteres"),
    description: z.string().optional(),
    manufacturer: z.string().optional(),
    model: z.string().optional(),
    serialNumber: z.string().optional(),
    patrimonio: z.string().optional(),
    yearOfManufacture: z.number().int().optional(),
    installationDate: z.string().optional(),
    capacity: z.string().optional(),
    workingPressure: z.string().optional(),
    power: z.string().optional(),
    location: z.string().optional(),
    responsavel: z.string().optional(),
    situacao: z.string().optional(),
    conservationState: z.string().optional(),
    technicalNotes: z.string().optional(),
    nextInspection: z.string().optional(),
  }),
});

export const updateEquipmentSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    clientId: z.string().uuid().optional(),
    unitId: z.string().uuid().optional().or(z.literal("")),
    categoryId: z.string().uuid().optional().or(z.literal("")),
    name: z.string().min(2).optional(),
    description: z.string().optional(),
    manufacturer: z.string().optional(),
    model: z.string().optional(),
    serialNumber: z.string().optional(),
    patrimonio: z.string().optional(),
    yearOfManufacture: z.number().int().optional(),
    installationDate: z.string().optional(),
    capacity: z.string().optional(),
    workingPressure: z.string().optional(),
    power: z.string().optional(),
    location: z.string().optional(),
    responsavel: z.string().optional(),
    situacao: z.string().optional(),
    conservationState: z.string().optional(),
    technicalNotes: z.string().optional(),
    nextInspection: z.string().optional(),
    status: z.enum(["ativo", "inativo"]).optional(),
  }),
});