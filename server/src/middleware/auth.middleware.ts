import { Request, Response, NextFunction } from "express";
import { verifyAccessToken, extractTokenFromHeader } from "../utils/jwt";

export interface JWTPayload {
  userId: string;
  tenantId: string;
  clientId?: string;
  email: string;
  role: string;
  isSuperAdmin: boolean;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: JWTPayload;
      tenantId?: string;
    }
  }
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractTokenFromHeader(req.headers.authorization);

    if (!token) {
      res.status(401).json({
        error: "Unauthorized",
        message: "Token de acesso não fornecido",
      });
      return;
    }

    const payload = await verifyAccessToken(token);

    if (!payload) {
      res.status(401).json({
        error: "Unauthorized",
        message: "Token inválido ou expirado",
      });
      return;
    }

    req.user = payload;
    req.tenantId = payload.tenantId;
    next();
  } catch {
    res.status(500).json({
      error: "Internal Server Error",
      message: "Erro ao validar token",
    });
  }
}

export function authorize(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized", message: "Autenticação necessária" });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: "Forbidden", message: "Permissão insuficiente" });
      return;
    }

    next();
  };
}