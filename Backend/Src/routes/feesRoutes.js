import express from "express";
import {authMiddleware} from "../middlewares/authMiddleware.js";
import {
  createFeesStructure,
  getAdminFeesReport,
  addOfflinePayment,
  updateFeeStatusManually,
  getStudentFees,
  createRazorpayOrder, 
  verifyRazorpayPayment,
  getAdminFeesStructure,
  getFeesStructureById,
  getFeesStructureStudents,
  getStudentFeeDetailsAdmin,
  updateFeesStructure,
} from "../controllers/feesController.js";

const router = express.Router();

/* ===== ADMIN ===== */
router.post("/structure", authMiddleware, createFeesStructure);
router.get("/admin/report", authMiddleware, getAdminFeesReport);
router.post("/offline-payment", authMiddleware, addOfflinePayment);
router.patch("/update-status", authMiddleware, updateFeeStatusManually);
router.get("/admin/structure",authMiddleware, getAdminFeesStructure);
router.get("/admin/structure/:id", getFeesStructureById);
router.get(
  "/admin/structure/:id/students",
  getFeesStructureStudents
);
router.get(
  "/admin/student/:studentFeeId",
  getStudentFeeDetailsAdmin
);
router.put(
  "/admin/structure/:id",
  updateFeesStructure
);

/* ===== PARENT ===== */
router.get("/student/:studentId", authMiddleware, getStudentFees);
router.post("/razorpay/order", authMiddleware, createRazorpayOrder);
router.post("/razorpay/verify", verifyRazorpayPayment);

export default router;