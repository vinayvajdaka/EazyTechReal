import express from "express";
import {
  createForgotPasswordRequest,
  getAllForgotRequestsAdmin,
  getForgotRequestByIdAdmin,
  resolveForgotPassword,
} from "../controllers/forgotPasswordController.js";
import { authMiddleware, roleGuard } from "../middlewares/authMiddleware.js";

const router = express.Router();

/* USER */
router.post("/", createForgotPasswordRequest);

/* ADMIN */
router.get(
  "/",
  authMiddleware,
  roleGuard("admin"),
  getAllForgotRequestsAdmin
);

router.get(
  "/:id",
  authMiddleware,
  roleGuard("admin"),
  getForgotRequestByIdAdmin
);

router.put(
  "/:id",
  authMiddleware,
  roleGuard("admin"),
  resolveForgotPassword
);

export default router;