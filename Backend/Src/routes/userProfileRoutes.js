import express from "express";
import {
  getMyProfile,
  updateMyProfile,
  changePassword
} from "../controllers/profiileController.js";
import { authMiddleware, } from "../middlewares/authMiddleware.js";
import {uploadAvatar} from "../middlewares/upload.js"

const router = express.Router();

// GET logged-in user's profile
router.get("/me", authMiddleware, getMyProfile);

// UPDATE logged-in user's profile
router.put(
  "/me",
  authMiddleware,
  uploadAvatar.single("avatar"),
  updateMyProfile
);
export default router;


/* CHANGE PASSWORD */
router.put(
  "/change-password",
  authMiddleware,
  changePassword
);