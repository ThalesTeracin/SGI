import { Request, Response, NextFunction } from "express";

export function tenantMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized", message: "Autenticação necessária" });
    return;
  }

  if (!req.tenantId) {
    res.status(400).json({ error: "Bad Request", message: "Contexto de empresa não definido" });
    return;
  }

  next();
}