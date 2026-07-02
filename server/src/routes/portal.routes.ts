import { Router } from "express";
import { portalController } from "../controllers/portal.controller";
import { authMiddleware, authorize } from "../middleware/auth.middleware";

const router = Router();

router.use(authMiddleware, authorize("client"));

router.get("/dashboard", portalController.dashboard);
router.get("/inspections", portalController.listInspections);
router.get("/inspections/:id", portalController.getInspection);
router.get("/equipments", portalController.listEquipments);

export default router;
