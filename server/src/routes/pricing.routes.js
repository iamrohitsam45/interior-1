import { Router } from "express";
import { getPricingContent, updatePricingContent } from "../controllers/pricing.controller.js";

const router = Router();

router.get("/", getPricingContent);
router.put("/", updatePricingContent);

export default router;
