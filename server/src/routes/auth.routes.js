import { Router } from "express";
import { googleCallback, login, signup, startGoogleAuth } from "../controllers/auth.controller.js";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/google", startGoogleAuth);
router.get("/google/callback", googleCallback);

export default router;
