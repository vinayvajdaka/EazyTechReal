import express from "express";
import { getTeacherSubjects, getTeacherTimetable } from "../controllers/teacherController.js";
import {authMiddleware,roleGuard} from "../middlewares/authMiddleware.js";

const router = express.Router();

/* ================= TEACHER SUBJECTS ================= */
// GET subjects assigned to teacher
router.get(
  "/:teacherId/subjects",
  authMiddleware,
  roleGuard("teacher"),
  getTeacherSubjects
);

/* ================= TEACHER TIMETABLE ================= */
// GET timetable for teacher (all subjects, all batches)
router.get(
  "/:teacherId/timetable",
  authMiddleware,
  roleGuard("teacher"),
  getTeacherTimetable
);

export default router;
