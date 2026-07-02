import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { validate } from "../middleware/validate.middleware";
import { loginRateLimiter, passwordResetRateLimiter } from "../utils/rate-limiter";
import {
  loginSchema,
  changePasswordSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
  refreshTokenSchema,
} from "../validators/auth.validator";
import { authMiddleware } from "../middleware/auth.middleware";

const router = Router();

router.post("/login", loginRateLimiter, validate(loginSchema), authController.login);
router.post("/logout", authMiddleware, authController.logout);
router.post("/refresh", validate(refreshTokenSchema), authController.refresh);
router.post("/change-password", authMiddleware, validate(changePasswordSchema), authController.changePassword);
router.post("/forgot-password", passwordResetRateLimiter, validate(requestPasswordResetSchema), authController.requestPasswordReset);
router.post("/reset-password", validate(resetPasswordSchema), authController.resetPassword);
router.get("/me", authMiddleware, authController.me);

export default router;