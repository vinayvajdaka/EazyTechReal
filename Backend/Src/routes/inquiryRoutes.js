
import express from "express";
import{
  createInquiry,
  getAllInquiries,
  toggleInquiryStatus,
  deleteInquiry,
  getPendingInquiryCount,
  getInquiryById,
}  from "../controllers/InquiryController.js";

const router = express.Router();

/* PUBLIC */
router.post("/", createInquiry);

/* ADMIN */
router.get("/:id", getInquiryById);
router.get("/", getAllInquiries);
router.get("/ic", getPendingInquiryCount);
router.put("/:id/resolve", toggleInquiryStatus  );
router.delete("/:id", deleteInquiry);

export default router;
