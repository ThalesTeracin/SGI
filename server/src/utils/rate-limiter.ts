import { Request, Response, NextFunction } from "express";

interface RateLimitStore {
  [key: string]: { count: number; resetTime: number };
}

const store: RateLimitStore = {};

export function createRateLimiter(
  windowMs: number,
  maxRequests: number,
  message: string = "Muitas requisições. Tente novamente mais tarde."
) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();

    if (!store[key] || now > store[key].resetTime) {
      store[key] = { count: 0, resetTime: now + windowMs };
    }

    store[key].count++;

    res.setHeader("X-RateLimit-Limit", maxRequests);
    res.setHeader("X-RateLimit-Remaining", Math.max(0, maxRequests - store[key].count));
    res.setHeader("X-RateLimit-Reset", new Date(store[key].resetTime).toISOString());

    if (store[key].count > maxRequests) {
      return res.status(429).json({
        error: "Too Many Requests",
        message,
        retryAfter: Math.ceil((store[key].resetTime - now) / 1000),
      });
    }

    next();
  };
}

export const loginRateLimiter = createRateLimiter(
  15 * 60 * 1000,
  5,
  "Muitas tentativas de login. Tente novamente em 15 minutos."
);

export const apiRateLimiter = createRateLimiter(
  60 * 1000,
  100,
  "Muitas requisições. Tente novamente em 1 minuto."
);

export const passwordResetRateLimiter = createRateLimiter(
  60 * 60 * 1000,
  3,
  "Muitas solicitações de recuperação de senha. Tente novamente em 1 hora."
);