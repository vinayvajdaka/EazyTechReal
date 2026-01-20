import express from "express";
import {
  createBatch,
  getAllBatches,
  getBatchById,
  updateBatch,
  disableBatch,
  assignStudentsToBatch,
  getStudentsOfBatch,
  removeStudentFromBatch
} from "../controllers/batchController.js";

import { authMiddleware, roleGuard } from "../middlewares/authMiddleware.js";

const router = express.Router();

/* -------------------- ADMIN ONLY -------------------- */
router.post("/", authMiddleware, roleGuard("admin"), createBatch);
router.put("/update/:id", authMiddleware, roleGuard("admin"), updateBatch);
router.patch("/:id", authMiddleware, roleGuard("admin"), disableBatch);
router.put("/assign-students/:batch_id", authMiddleware, roleGuard("admin"), assignStudentsToBatch);
router.get("/all", authMiddleware, roleGuard("admin"), getAllBatches);
router.get("/:batch_id/students",authMiddleware,roleGuard("admin"),getStudentsOfBatch);
// userRoutes.js
router.put(
  "/remove-from-batch/:student_id",
  authMiddleware,
  roleGuard("admin"),
  removeStudentFromBatch
);


/* -------------------- SHARED SAFE ROUTE -------------------- */
router.get("/:id", authMiddleware, getBatchById);  

export default router;
