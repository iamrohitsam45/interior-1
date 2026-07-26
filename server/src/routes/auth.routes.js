import { Router } from "express";
import { requireAuth } from "@clerk/express";
import {
  googleCallback,
  login,
  signup,
  startGoogleAuth,
  clerkSync,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/google", startGoogleAuth);
router.get("/google/callback", googleCallback);

router.post("/clerk-sync", requireAuth(), clerkSync);

export default router;