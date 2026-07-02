import { z } from "zod";

export const publicSignupSchema = z.object({
  body: z.object({
    companyName: z.string().min(2, "Nome da empresa deve ter no mínimo 2 caracteres"),
    companyEmail: z.string().email("E-mail da empresa inválido"),
    cnpj: z
      .string()
      .regex(/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/, "CNPJ inválido")
      .optional(),
    phone: z.string().optional(),
    adminName: z.string().min(2, "Nome do administrador deve ter no mínimo 2 caracteres"),
    adminEmail: z.string().email("E-mail do administrador inválido"),
    adminPassword: z.string().min(8, "Senha deve ter no mínimo 8 caracteres"),
    planCode: z.enum(["free", "pro", "enterprise"]).default("free"),
  }),
});

export type PublicSignupInput = z.infer<typeof publicSignupSchema>["body"];
