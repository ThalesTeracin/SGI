import { Router } from "express";
import { inspectionController, inspectionTypeController, checklistTemplateController } from "../controllers/inspection.controller";
import { validate } from "../middleware/validate.middleware";
import { authMiddleware, authorize } from "../middleware/auth.middleware";
import { photoUpload, documentUpload } from "../utils/upload";
import {
  createInspectionSchema,
  updateInspectionSchema,
  changeStatusSchema,
  measurementSchema,
  irregularitySchema,
  recommendationSchema,
  technicalOpinionSchema,
} from "../validators/inspection.validator";

import { checkTenantLimit } from "../middleware/tenant-limits.middleware";

const router = Router();

// Type and template routes (must come before :id to avoid conflicts)
router.get("/types", authMiddleware, inspectionTypeController.findAll);
router.get("/templates", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant", "client"), checklistTemplateController.findAll);
router.get("/templates/:id", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant", "client"), checklistTemplateController.findById);

router.post("/", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant"), checkTenantLimit("maxInspectionsPerMonth"), validate(createInspectionSchema), inspectionController.create);
router.get("/", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant", "client"), inspectionController.findAll);
router.get("/:id", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant", "client"), inspectionController.findById);
router.put("/:id", authMiddleware, authorize("super_admin", "admin", "engineer", "technician"), validate(updateInspectionSchema), inspectionController.update);
router.delete("/:id", authMiddleware, authorize("super_admin", "admin"), inspectionController.delete);

router.patch("/:id/status", authMiddleware, authorize("super_admin", "admin", "engineer", "technician"), validate(changeStatusSchema), inspectionController.changeStatus);

router.post("/:id/answers", authMiddleware, authorize("super_admin", "admin", "engineer", "technician"), inspectionController.saveAnswers);

router.post("/:id/measurements", authMiddleware, authorize("super_admin", "admin", "engineer", "technician"), validate(measurementSchema), inspectionController.addMeasurement);
router.get("/:id/measurements", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant", "client"), inspectionController.listMeasurements);

router.post("/:id/irregularities", authMiddleware, authorize("super_admin", "admin", "engineer", "technician"), validate(irregularitySchema), inspectionController.addIrregularity);
router.get("/:id/irregularities", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant", "client"), inspectionController.listIrregularities);

router.post("/:id/recommendations", authMiddleware, authorize("super_admin", "admin", "engineer", "technician"), validate(recommendationSchema), inspectionController.addRecommendation);
router.get("/:id/recommendations", authMiddleware, authorize("super_admin", "admin", "engineer", "technician", "attendant", "client"), inspectionController.listRecommendations);

router.post("/:id/technical-opinion", authMiddleware, authorize("super_admin", "admin", "engineer"), validate(technicalOpinionSchema), inspectionController.saveTechnicalOpinion);

router.post("/:id/photos", authMiddleware, authorize("super_admin", "admin", "engineer", "technician"), photoUpload.single("photo"), inspectionController.addPhoto);
router.delete("/:id/photos/:photoId", authMiddleware, authorize("super_admin", "admin", "engineer", "technician"), inspectionController.deletePhoto);
router.post("/:id/attachments", authMiddleware, authorize("super_admin", "admin", "engineer"), documentUpload.single("attachment"), inspectionController.addAttachment);
router.delete("/:id/attachments/:attachmentId", authMiddleware, authorize("super_admin", "admin", "engineer"), inspectionController.deleteAttachment);

export default router;