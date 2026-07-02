import prisma from "../config/prisma";
import { randomBytes } from "crypto";

export class RefreshTokenRepository {
  generateToken(): string {
    return randomBytes(32).toString("hex");
  }

  async create(userId: string, expiresAt: Date, token?: string) {
    const tokenValue = token || this.generateToken();
    return prisma.refreshToken.create({
      data: {
        userId,
        token: tokenValue,
        expiresAt,
      },
    });
  }

  async findByToken(token: string) {
    return prisma.refreshToken.findUnique({
      where: { token },
      include: { user: { include: { tenant: true } } },
    });
  }

  async findValidByToken(token: string) {
    return prisma.refreshToken.findFirst({
      where: {
        token,
        isRevoked: false,
        expiresAt: { gt: new Date() },
      },
      include: { user: { include: { tenant: true } } },
    });
  }

  async revoke(token: string) {
    return prisma.refreshToken.update({
      where: { token },
      data: { isRevoked: true },
    });
  }

  async revokeAllForUser(userId: string) {
    return prisma.refreshToken.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    });
  }

  async deleteExpired() {
    return prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }

  async deleteById(id: string) {
    return prisma.refreshToken.delete({
      where: { id },
    });
  }
}

export const refreshTokenRepository = new RefreshTokenRepository();