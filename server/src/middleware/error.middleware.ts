import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string,
    public details?: unknown
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error(`[ERROR] ${req.method} ${req.path}:`, error);

  if (error instanceof ZodError) {
    res.status(400).json({
      error: "Validation Error",
      message: "Dados de entrada inválidos",
      details: error.errors.map((e) => ({
        field: e.path.join("."),
        message: e.message,
      })),
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const field = (error.meta?.target as string[])?.join(", ") || "campo";
      res.status(409).json({
        error: "Conflict",
        message: `${field} já está em uso`,
      });
      return;
    }
    if (error.code === "P2025") {
      res.status(404).json({
        error: "Not Found",
        message: "Registro não encontrado",
      });
      return;
    }
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: error.code || "Error",
      message: error.message,
      details: error.details,
    });
    return;
  }

  res.status(500).json({
    error: "Internal Server Error",
    message: process.env.NODE_ENV === "development" ? error.message : "Erro interno do servidor",
  });
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: "Not Found",
    message: `Rota ${req.method} ${req.path} não encontrada`,
  });
}