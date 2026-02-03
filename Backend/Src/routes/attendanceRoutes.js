import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";

import {
  takeAttendance,
  getStudentAttendance,
  getChildAttendance,
  getAttendanceAdmin,
  getAttendanceSummary,
  getTeacherTodayLectures,
  getAttendanceStudents,
  getLectureAttendance,
} from "../controllers/attendanceController.js";

const router = express.Router();

/* ================= TEACHER ================= */
/* Take / Update attendance */
router.post(
  "/",
  authMiddleware,
  takeAttendance
);

router.get(
  "/students",               // 
  authMiddleware,
  getAttendanceStudents
);

router.get(
  "/lecture",
  authMiddleware,
  getLectureAttendance
);

router.get("/teacher/today",authMiddleware,getTeacherTodayLectures)

/* ================= STUDENT ================= */
/* View own attendance */
router.get(
  "/student",
  authMiddleware,
  getStudentAttendance
);

/* ================= PARENT ================= */
/* View child attendance */
router.get(
  "/parent",
  authMiddleware,
  getChildAttendance
);

  /* ================= ADMIN ================= */
  /* Filtered attendance */
  router.get(
    "/admin",
    authMiddleware,
    getAttendanceAdmin
  );

/* ================= COMMON ================= */
/* Attendance percentage */
router.get(
  "/summary",
  authMiddleware,
  getAttendanceSummary
);

export default router;