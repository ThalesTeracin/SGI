import { Router } from "express";
import healthRoutes from "./health.routes";
import authRoutes from "./auth.routes";
import tenantRoutes from "./tenant.routes";
import userRoutes from "./user.routes";
import clientRoutes from "./client.routes";
import unitRoutes from "./unit.routes";
import equipmentRoutes from "./equipment.routes";
import inspectionRoutes from "./inspection.routes";
import dashboardRoutes from "./dashboard.routes";
import billingRoutes from "./billing.routes";
import portalRoutes from "./portal.routes";
import publicRoutes from "./public.routes";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/tenants", tenantRoutes);
router.use("/users", userRoutes);
router.use("/clients", clientRoutes);
router.use("/units", unitRoutes);
router.use("/equipments", equipmentRoutes);
router.use("/inspections", inspectionRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/billing", billingRoutes);
router.use("/portal", portalRoutes);
router.use("/public", publicRoutes);

export default router;