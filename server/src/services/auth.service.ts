import { AppError } from "../middleware/error.middleware";
import { userRepository } from "../repositories/user.repository";
import { refreshTokenRepository } from "../repositories/refresh-token.repository";
import { generateAccessToken } from "../utils/jwt";
import { hashPassword, verifyPassword } from "../utils/hash";
import { sendEmail, generatePasswordResetEmail } from "../utils/email";
import { env } from "../config/env";
import { randomBytes } from "crypto";
import prisma from "../config/prisma";

interface LoginResult {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    tenantId: string;
    clientId?: string;
    tenantName: string;
    isSuperAdmin: boolean;
  };
  accessToken: string;
  refreshToken: string;
}

const REFRESH_TOKEN_EXPIRY_DAYS = 7;
const RESET_TOKEN_EXPIRY_HOURS = 1;

export class AuthService {
  async login(email: string, password: string): Promise<LoginResult> {
    const user = await userRepository.findByEmail(email);

    if (!user || user.deletedAt) {
      throw new AppError(401, "Credenciais inválidas", "INVALID_CREDENTIALS");
    }

    if (!user.isActive) {
      throw new AppError(401, "Usuário inativo. Contate o administrador.", "USER_INACTIVE");
    }

    if (!user.tenant.isActive) {
      throw new AppError(401, "Empresa inativa. Contate o suporte.", "TENANT_INACTIVE");
    }

    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      throw new AppError(401, "Credenciais inválidas", "INVALID_CREDENTIALS");
    }

    await userRepository.updateLastLogin(user.id);

    const isSuperAdmin = user.role === "super_admin";
    const accessToken = await generateAccessToken({
      userId: user.id,
      tenantId: user.tenantId,
      clientId: user.clientId || undefined,
      email: user.email,
      role: user.role,
      isSuperAdmin,
    });

    const refreshTokenValue = refreshTokenRepository.generateToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

    await refreshTokenRepository.create(user.id, expiresAt, refreshTokenValue);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId,
        clientId: user.clientId || undefined,
        tenantName: user.tenant.name,
        isSuperAdmin,
      },
      accessToken,
      refreshToken: refreshTokenValue,
    };
  }

  async logout(refreshToken: string): Promise<void> {
    await refreshTokenRepository.revoke(refreshToken);
  }

  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const stored = await refreshTokenRepository.findValidByToken(refreshToken);

    if (!stored) {
      throw new AppError(401, "Refresh token inválido ou expirado", "INVALID_REFRESH_TOKEN");
    }

    const user = stored.user;
    await refreshTokenRepository.revoke(refreshToken);

    const isSuperAdmin = user.role === "super_admin";
    const accessToken = await generateAccessToken({
      userId: user.id,
      tenantId: user.tenantId,
      clientId: user.clientId || undefined,
      email: user.email,
      role: user.role,
      isSuperAdmin,
    });

    const newRefreshTokenValue = refreshTokenRepository.generateToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

    await refreshTokenRepository.create(user.id, expiresAt, newRefreshTokenValue);

    return { accessToken, refreshToken: newRefreshTokenValue };
  }

  async requestPasswordReset(email: string): Promise<void> {
    const user = await userRepository.findByEmail(email);

    if (!user || user.deletedAt) return;

    const resetToken = randomBytes(32).toString("hex");
    const hashedToken = await hashPassword(resetToken);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + RESET_TOKEN_EXPIRY_HOURS);

    await prisma.passwordResetToken.create({
      data: { userId: user.id, token: hashedToken, expiresAt },
    });

    const resetLink = `${env.FRONTEND_URL}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;
    const { subject, html, text } = generatePasswordResetEmail(resetLink, user.name);
    await sendEmail({ to: email, subject, html, text });
  }

  async resetPassword(token: string, email: string, newPassword: string): Promise<void> {
    const user = await userRepository.findByEmail(email);
    if (!user || user.deletedAt) {
      throw new AppError(400, "Token inválido ou expirado", "INVALID_RESET_TOKEN");
    }

    const resetRecord = await prisma.passwordResetToken.findFirst({
      where: { userId: user.id, used: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
    });

    if (!resetRecord) {
      throw new AppError(400, "Token inválido ou expirado", "INVALID_RESET_TOKEN");
    }

    const isValid = await verifyPassword(token, resetRecord.token);
    if (!isValid) {
      throw new AppError(400, "Token inválido ou expirado", "INVALID_RESET_TOKEN");
    }

    await userRepository.updatePassword(user.id, newPassword);
    await refreshTokenRepository.revokeAllForUser(user.id);
    await prisma.passwordResetToken.update({
      where: { id: resetRecord.id },
      data: { used: true },
    });
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await userRepository.findById(userId);
    if (!user || user.deletedAt) {
      throw new AppError(404, "Usuário não encontrado", "USER_NOT_FOUND");
    }

    const isValid = await verifyPassword(currentPassword, user.password);
    if (!isValid) {
      throw new AppError(401, "Senha atual incorreta", "INVALID_CURRENT_PASSWORD");
    }

    await userRepository.updatePassword(userId, newPassword);
    await refreshTokenRepository.revokeAllForUser(userId);
  }
}

export const authService = new AuthService();