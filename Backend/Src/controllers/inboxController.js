import Inquiry from "../models/Inquiry.js"
import Report from "../models/report.js"
import forgotPasswordRequest from "../models/forgotPasswordRequest.js";

export const getInboxPendingCount = async (req, res) => {
  try {
    console.log("📥 Inbox count reached");

    const inquiryCount = await Inquiry.countDocuments({
      status: { $ne: "resolved" },
    });

    const reportCount = await Report.countDocuments({
      status: { $in: ["pending", "in_progress"] },
    });

     const forgotCount = await forgotPasswordRequest.countDocuments({
      status: "pending",
    });

    res.json({
      success: true,
      count: inquiryCount + reportCount + forgotCount
    });
  } catch (err) {
    console.error("❌ Inbox count error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};