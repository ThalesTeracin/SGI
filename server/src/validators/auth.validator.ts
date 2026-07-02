import { z } from "zod";

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email("E-mail inválido"),
    password: z.string().min(8, "Senha deve ter no mínimo 8 caracteres"),
  }),
});

export const registerTenantSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres"),
    razaoSocial: z.string().min(2, "Razão social deve ter no mínimo 2 caracteres").optional(),
    cnpj: z.string().regex(/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/, "CNPJ inválido").optional(),
    email: z.string().email("E-mail inválido").optional(),
    telefone: z.string().optional(),
    endereco: z.object({
      cep: z.string().optional(),
      logradouro: z.string().optional(),
      numero: z.string().optional(),
      complemento: z.string().optional(),
      bairro: z.string().optional(),
      cidade: z.string().optional(),
      uf: z.string().length(2).optional(),
    }).optional(),
    plan: z.enum(["free", "basic", "pro", "enterprise"]).optional(),
  }),
});

export const updateTenantSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    razaoSocial: z.string().min(2).optional(),
    cnpj: z.string().regex(/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/).optional(),
    email: z.string().email().optional(),
    telefone: z.string().optional(),
    endereco: z.object({
      cep: z.string().optional(),
      logradouro: z.string().optional(),
      numero: z.string().optional(),
      complemento: z.string().optional(),
      bairro: z.string().optional(),
      cidade: z.string().optional(),
      uf: z.string().length(2).optional(),
    }).optional(),
    status: z.enum(["ativo", "suspenso"]).optional(),
    plan: z.enum(["free", "basic", "pro", "enterprise"]).optional(),
  }),
  params: z.object({
    id: z.string().uuid("ID inválido"),
  }),
});

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres"),
    email: z.string().email("E-mail inválido"),
    password: z.string().min(8, "Senha deve ter no mínimo 8 caracteres"),
    role: z.enum(["super_admin", "admin", "engineer", "technician", "attendant", "client"]).optional(),
    clientId: z.string().uuid().optional().or(z.literal("")),
  }),
  params: z.object({
    tenantId: z.string().uuid("ID do tenant inválido").optional(),
  }),
});

export const updateUserSchema = z.object({
  body: z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    role: z.enum(["super_admin", "admin", "engineer", "technician", "attendant", "client"]).optional(),
    isActive: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().uuid("ID inválido"),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, "Senha atual é obrigatória"),
    newPassword: z.string().min(8, "Nova senha deve ter no mínimo 8 caracteres"),
  }),
});

export const requestPasswordResetSchema = z.object({
  body: z.object({
    email: z.string().email("E-mail inválido"),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, "Token é obrigatório"),
    newPassword: z.string().min(8, "Nova senha deve ter no mínimo 8 caracteres"),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, "Refresh token é obrigatório"),
  }),
});

export const tenantParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid("ID inválido"),
  }),
});

export const userParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid("ID inválido"),
  }),
});

export type LoginInput = z.infer<typeof loginSchema>["body"];
export type RegisterTenantInput = z.infer<typeof registerTenantSchema>["body"];
export type UpdateTenantInput = z.infer<typeof updateTenantSchema>["body"];
export type CreateUserInput = z.infer<typeof createUserSchema>["body"];
export type UpdateUserInput = z.infer<typeof updateUserSchema>["body"];
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>["body"];
export type RequestPasswordResetInput = z.infer<typeof requestPasswordResetSchema>["body"];
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>["body"];
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>["body"];