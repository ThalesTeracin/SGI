import { Router } from "express";
import { equipmentController, categoryController } from "../controllers/cadastro.controller";
import { validate } from "../middleware/validate.middleware";
import { authMiddleware, authorize } from "../middleware/auth.middleware";
import { photoUpload, documentUpload } from "../utils/upload";
import {
  createEquipmentSchema,
  updateEquipmentSchema,
} from "../validators/client.validator";

import { checkTenantLimit } from "../middleware/tenant-limits.middleware";

const router = Router();

router.get("/categories", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant"), categoryController.findAll);

router.post("/", authMiddleware, authorize("super_admin", "admin", "engineer"), checkTenantLimit("maxEquipments"), validate(createEquipmentSchema), equipmentController.create);
router.get("/", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant"), equipmentController.findAll);
router.get("/qr/:qrCode", equipmentController.getPublicByQR); // public route
router.get("/:id", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant"), equipmentController.findById);
router.put("/:id", authMiddleware, authorize("super_admin", "admin", "engineer"), validate(updateEquipmentSchema), equipmentController.update);
router.delete("/:id", authMiddleware, authorize("super_admin", "admin"), equipmentController.delete);
router.patch("/:id/restore", authMiddleware, authorize("super_admin", "admin"), equipmentController.restore);

router.post("/:id/photos", authMiddleware, authorize("super_admin", "admin", "engineer", "technician"), photoUpload.single("photo"), equipmentController.addPhoto);
router.delete("/:id/photos/:photoId", authMiddleware, authorize("super_admin", "admin", "engineer", "technician"), equipmentController.deletePhoto);
router.post("/:id/documents", authMiddleware, authorize("super_admin", "admin", "engineer"), documentUpload.single("document"), equipmentController.addDocument);
router.delete("/:id/documents/:docId", authMiddleware, authorize("super_admin", "admin", "engineer"), equipmentController.deleteDocument);

export default router;