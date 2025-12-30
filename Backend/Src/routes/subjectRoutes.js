import express from "express";
import {
  createSubject,
  getSubjects,
  getSubjectById,
  updateSubject,
  deleteSubject,
} from "../controllers/subjectController.js";

import {authMiddleware,roleGuard} from "../middlewares/authMiddleware.js"

const router = express.Router();

// Admin-only
router.post("/", authMiddleware, roleGuard("admin"), createSubject);
router.put("/:id", authMiddleware, roleGuard("admin"), updateSubject);
router.delete("/:id", authMiddleware, roleGuard("admin"), deleteSubject);

// All logged-in users
router.get("/", authMiddleware, getSubjects);
router.get("/:id", authMiddleware, getSubjectById);

export default router;
