import { Router } from "express";
import { tenantController } from "../controllers/auth.controller";
import { validate } from "../middleware/validate.middleware";
import { authMiddleware, authorize } from "../middleware/auth.middleware";
import { registerTenantSchema, updateTenantSchema, tenantParamsSchema } from "../validators/auth.validator";

const router = Router();

router.post("/", authMiddleware, authorize("super_admin", "admin"), validate(registerTenantSchema), tenantController.create);
router.get("/", authMiddleware, authorize("super_admin", "admin"), tenantController.findAll);
router.get("/:id", authMiddleware, authorize("super_admin", "admin"), validate(tenantParamsSchema), tenantController.findById);
router.put("/:id", authMiddleware, authorize("super_admin", "admin"), validate(updateTenantSchema), tenantController.update);
router.patch("/:id/suspend", authMiddleware, authorize("super_admin"), validate(tenantParamsSchema), tenantController.suspend);
router.patch("/:id/activate", authMiddleware, authorize("super_admin"), validate(tenantParamsSchema), tenantController.activate);
router.delete("/:id", authMiddleware, authorize("super_admin"), validate(tenantParamsSchema), tenantController.delete);

export default router;