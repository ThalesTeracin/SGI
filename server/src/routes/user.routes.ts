import { Router } from "express";
import { userController } from "../controllers/auth.controller";
import { validate } from "../middleware/validate.middleware";
import { authMiddleware, authorize } from "../middleware/auth.middleware";
import { createUserSchema, updateUserSchema, userParamsSchema } from "../validators/auth.validator";

import { checkTenantLimit } from "../middleware/tenant-limits.middleware";

const router = Router();

router.post("/", authMiddleware, authorize("super_admin", "admin"), checkTenantLimit("maxUsers"), validate(createUserSchema), userController.create);
router.get("/", authMiddleware, authorize("super_admin", "admin", "engineer", "attendant"), userController.findAll);
router.get("/:id", authMiddleware, authorize("super_admin", "admin", "engineer", "attendant"), validate(userParamsSchema), userController.findById);
router.put("/:id", authMiddleware, authorize("super_admin", "admin"), validate(updateUserSchema), userController.update);
router.delete("/:id", authMiddleware, authorize("super_admin", "admin"), validate(userParamsSchema), userController.delete);

export default router;