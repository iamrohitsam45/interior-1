import { Router } from "express";
import { getProjectsContent, updateProjectsContent } from "../controllers/projects.controller.js";

const router = Router();

router.get("/", getProjectsContent);
router.put("/", updateProjectsContent);

export default router;
