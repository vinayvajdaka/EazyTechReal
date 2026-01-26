import express from "express";
import { createUser,updateUser,getAllUsers,getUserById, toggleUserStatus } from "../controllers/userController.js";
import { authMiddleware, roleGuard } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Only admin can create users
router.post("/users/create", authMiddleware, roleGuard("admin"), createUser);


// GET ALL USERS
router.get("/users", authMiddleware, roleGuard("admin","student"), getAllUsers);

// GET SINGLE USER
router.get("/users/:id", authMiddleware, roleGuard("admin","parent","teacher"), getUserById);

// UPDATE USER
router.put("/users/:id", authMiddleware, roleGuard("admin","student","teacher","parent"), updateUser);

// DELETE USER
router.patch("/users/:id", authMiddleware, roleGuard("admin"), toggleUserStatus);

export default router;
