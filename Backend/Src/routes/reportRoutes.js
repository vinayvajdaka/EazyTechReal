import express from "express";
import {
  createReport,
  getAllReportsAdmin,
  updateReportStatus,
  deleteReportAdmin,
  getMyReports
} from "../controllers/reportController.js";
import { authMiddleware, roleGuard } from "../middlewares/authMiddleware.js";

const router = express.Router();

/* STUDENT / PARENT / TEACHER */
router.post(
  "/",
  authMiddleware,
  roleGuard("student", "parent", "teacher"),
  createReport
);

/* ADMIN */
router.get(
  "/",
  authMiddleware,
  roleGuard("admin"),
  getAllReportsAdmin
);

router.put(
  "/:id",
  authMiddleware,
  roleGuard("admin"),
  updateReportStatus
);

router.delete(
  "/:id",
  authMiddleware,
  roleGuard("admin"),
  deleteReportAdmin
);

router.get(
  "/my",
  authMiddleware,
  roleGuard("student", "parent", "teacher"),
  getMyReports
);

export default router;