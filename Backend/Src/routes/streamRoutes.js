import express from "express";
import {
  createStream,
  getStreams,
  getStreamsById,
  updateStream,
  deleteStream,
} from "../controllers/streamController.js";

import {authMiddleware,roleGuard} from "../middlewares/authMiddleware.js"

const router = express.Router();

// CREATE
router.post("/",authMiddleware,roleGuard("admin"), createStream);

// READ
router.get("/",authMiddleware, getStreams); 

// READ By Id
router.get("/:id",authMiddleware,getStreamsById );

// UPDATE
router.put("/:id",authMiddleware,roleGuard('admin'), updateStream);

// DELETE
router.delete("/:id",authMiddleware,roleGuard('admin'), deleteStream);

export default router;
