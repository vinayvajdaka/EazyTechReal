import express from "express";
import { getInboxPendingCount } from "../controllers/inboxController.js";
import { authMiddleware, roleGuard } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get(
  "/pending-count",
  authMiddleware,
  roleGuard("admin"),
  getInboxPendingCount
);

export default router;