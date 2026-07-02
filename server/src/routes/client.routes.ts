import { Router } from "express";
import { clientController } from "../controllers/cadastro.controller";
import { validate } from "../middleware/validate.middleware";
import { authMiddleware, authorize } from "../middleware/auth.middleware";
import {
  createClientPF,
  createClientPJ,
  updateClientPF,
  updateClientPJ,
} from "../validators/client.validator";

import { checkTenantLimit } from "../middleware/tenant-limits.middleware";

const router = Router();

router.post("/pf", authMiddleware, authorize("super_admin", "admin", "engineer", "attendant"), checkTenantLimit("maxClients"), validate(createClientPF), clientController.createPF);
router.post("/pj", authMiddleware, authorize("super_admin", "admin", "engineer", "attendant"), checkTenantLimit("maxClients"), validate(createClientPJ), clientController.createPJ);
router.get("/", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant"), clientController.findAll);
router.get("/:id", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant"), clientController.findById);
router.put("/:id/pf", authMiddleware, authorize("super_admin", "admin", "engineer", "attendant"), validate(updateClientPF), clientController.update);
router.put("/:id/pj", authMiddleware, authorize("super_admin", "admin", "engineer", "attendant"), validate(updateClientPJ), clientController.update);
router.delete("/:id", authMiddleware, authorize("super_admin", "admin"), clientController.delete);
router.patch("/:id/restore", authMiddleware, authorize("super_admin", "admin"), clientController.restore);

export default router;