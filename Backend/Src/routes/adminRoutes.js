import express from "express";
import { createUser,updateUser,getAllUsers,deleteUser,getUserById } from "../controllers/userController.js";
import { authMiddleware, roleGuard } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Only admin can create users
router.post("/users/create", authMiddleware, roleGuard("admin"), createUser);


// GET ALL USERS
router.get("/users", authMiddleware, roleGuard("admin"), getAllUsers);

// GET SINGLE USER
router.get("/users/:id", authMiddleware, roleGuard("admin"), getUserById);

// UPDATE USER
router.put("/users/:id", authMiddleware, roleGuard("admin","student","teacher","parent"), updateUser);

// DELETE USER
router.delete("/users/:id", authMiddleware, roleGuard("admin"), deleteUser);

export default router;
