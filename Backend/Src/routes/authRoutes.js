import express from "express";
import { loginUser,adminLogin, verifyAdmin} from "../controllers/authControllers.js";
import { authMiddleware, roleGuard } from "../middlewares/authMiddleware.js";

const router = express.Router();
router.post("/login", loginUser);
router.post("/admin/login", adminLogin);
router.get("/admin/verify",authMiddleware,roleGuard("admin"), verifyAdmin);
export default router;
        