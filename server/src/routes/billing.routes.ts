import { Router } from "express";
import { billingController } from "../controllers/billing.controller";
import { authMiddleware, authorize } from "../middleware/auth.middleware";

const router = Router();

router.get("/plans", billingController.listPlans);
router.get("/subscription", authMiddleware, authorize("super_admin", "admin"), billingController.getSubscription);
router.get("/usage", authMiddleware, billingController.getUsage);
router.post("/checkout", authMiddleware, authorize("super_admin", "admin"), billingController.createCheckout);
router.post("/webhook", billingController.webhook);

export default router;
