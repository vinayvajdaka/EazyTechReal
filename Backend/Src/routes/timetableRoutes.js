import express from "express";
import {
  createTimetable,
  updateTimetable,
  updateLecture,
  deleteTimetable,
  getBatchTimetable
} from "../controllers/timetableController.js";

import {authMiddleware,roleGuard} from "../middlewares/authMiddleware.js";


const router = express.Router();

/* ---------------- ADMIN ROUTES ---------------- */

// Create timetable (ADMIN only)
router.post(
  "/",
  authMiddleware,
  roleGuard("admin"),
  createTimetable
);

// Update full timetable (ADMIN only)
router.put(
  "/:id",
  authMiddleware,
  roleGuard("admin"),
  updateTimetable
);

// Update single lecture (ADMIN only)
router.patch(
  "/:timetable_id/:day/:lecture_index",
  authMiddleware,
  roleGuard("admin"),
  updateLecture
);

// Delete timetable (ADMIN only)
router.delete(
  "/:id",
  authMiddleware,
  roleGuard("admin"),
  deleteTimetable
);

/* ---------------- APP ROUTES ---------------- */

// Get timetable by batch (Student & Teacher)
router.get(
  "/batch/:batch_id",
  authMiddleware,
  roleGuard("student", "teacher"),
  getBatchTimetable
);

export default router;
