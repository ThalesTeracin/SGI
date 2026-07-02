import { Router } from "express";
import { unitController } from "../controllers/cadastro.controller";
import { validate } from "../middleware/validate.middleware";
import { authMiddleware, authorize } from "../middleware/auth.middleware";
import { createUnitSchema, updateUnitSchema } from "../validators/client.validator";

const router = Router();

router.post("/", authMiddleware, authorize("super_admin", "admin", "engineer", "attendant"), validate(createUnitSchema), unitController.create);
router.get("/", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant"), unitController.findAll);
router.get("/:id", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant"), unitController.findById);
router.put("/:id", authMiddleware, authorize("super_admin", "admin", "engineer", "attendant"), validate(updateUnitSchema), unitController.update);
router.delete("/:id", authMiddleware, authorize("super_admin", "admin"), unitController.delete);
router.patch("/:id/restore", authMiddleware, authorize("super_admin", "admin"), unitController.restore);

export default router;