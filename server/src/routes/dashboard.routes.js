import { Router } from "express";
import { getDashboardContent, updateDashboardContent } from "../controllers/dashboard.controller.js";

const router = Router();

router.get("/", getDashboardContent);
router.put("/", updateDashboardContent);

export default router;
