import { Router } from "express";
import { publicController } from "../controllers/public.controller";

const router = Router();

router.get("/plans", publicController.listPlans);
router.post("/signup", publicController.signup);

export default router;
