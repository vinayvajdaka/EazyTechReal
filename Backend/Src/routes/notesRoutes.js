import express from "express";
import {
  uploadNotes,
  updateNote,
  deleteNote,
  getStudentNotes,
 getAllNotesAdmin
} from "../controllers/notesController.js";

import { authMiddleware, roleGuard } from "../middlewares/authMiddleware.js";
import { uploadNotesFiles } from "../middlewares/upload.js";

const router = express.Router();

/* ================= CREATE NOTE ================= */
router.post(
  "/",
  authMiddleware,
  roleGuard("teacher"),
  uploadNotesFiles.array("files", 5),
  uploadNotes
);

/* ================= UPDATE NOTE ================= */
router.put(
  "/:id",
  authMiddleware,
  roleGuard("teacher", "admin"),
  uploadNotesFiles.array("files", 5),
  updateNote
);

/* ================= DELETE NOTE (ADMIN) ================= */
router.delete(
  "/:id",
  authMiddleware,
  roleGuard("admin"),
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