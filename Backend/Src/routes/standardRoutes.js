// routes/standards.routes.js
import express from "express";
import {
  createStandard,
  getStandards,
  getStandardById,
  updateStandard,
  deleteStandard,
} from "../controllers/standradController.js";

import {authMiddleware,roleGuard} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Admin-only
router.post("/", authMiddleware, roleGuard("admin"), createStandard);
router.put("/:id", authMiddleware, roleGuard("admin"), updateStandard);
router.delete("/:id", authMiddleware, roleGuard("admin"), deleteStandard);

// All logged-in users
router.get("/", authMiddleware, getStandards);
router.get("/:id", authMiddleware, getStandardById);

export default router;
