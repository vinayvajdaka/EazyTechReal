import express from "express";
import {
  uploadNotes,
  updateNote,
  deleteNote,
  getStudentNotes,
 getAllNotesAdmin,
 getTeacherNotes
} from "../controllers/notesController.js";

import { authMiddleware, roleGuard } from "../middlewares/authMiddleware.js";
import { uploadNotesFiles } from "../middlewares/upload.js";

const router = express.Router();

/* ================= CREATE NOTE ================= */
router.post(
  "/",
  authMiddleware,
  roleGuard("teacher"),
  uploadNotesFiles,
  uploadNotes
);

router.get(
  "/teacher",
  authMiddleware,
  roleGuard("teacher"),
  getTeacherNotes
);

/* ================= UPDATE NOTE ================= */
router.put(
  "/:id",
  authMiddleware,
  roleGuard("teacher", "admin"),
  uploadNotesFiles,
  updateNote
);

/* ================= DELETE NOTE (ADMIN) ================= */
router.delete(
  "/:id",
  authMiddleware,
  roleGuard("admin","teacher"),
  deleteNote
);

/* ================= STUDENT / PARENT ================= */
router.get(
  "/student",
  authMiddleware,
  roleGuard("student", "parent"),
  getStudentNotes
);

/* ================= ADMIN VIEW ================= */
router.get(
  "/",
  authMiddleware,
  roleGuard("admin"),
  getAllNotesAdmin
);

export default router;