import Inquiry from "../models/Inquiry.js";
import Report from "../models/report.js";

/* ================= CREATE INQUIRY ================= */
export const createInquiry = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.json({
        success: false,
        message: "All fields are required",
      });
    }

    const inquiry = await Inquiry.create({
      name,
      email,
      message,
    });

    res.json({
      success: true,
      message: "Inquiry submitted successfully",
      inquiry,
    });
  } catch (err) {
    res.json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= GET ALL INQUIRIES ================= */
export const getAllInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      inquiries,
    });
  } catch (err) {
    res.json({
      success: false,
      message: err.message,
    });
  }
};



/* ================= GET BY ID ================= */
export const getInquiryById = async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found",
      });
    }

    res.json({
      success: true,
      inquiry,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch inquiry",
    });
  }
};


/* ================= PENDING COUNT ================= */


export const getInboxPendingCount = async (req, res) => {
  try {
    console.log("reached")
    const inquiryCount = await Inquiry.countDocuments({
      status: { $ne: "resolved" },
    });

    const reportCount = await Report.countDocuments({
      status: { $in: ["pending", "in_progress"] },
    });

    const total = inquiryCount + reportCount;

    res.json({
      success: true,
      count: total,
      breakdown: {
        inquiries: inquiryCount,
        reports: reportCount,
      },
    });
  } catch (err) {
    console.error("❌ Inbox count error:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= RESOLVE INQUIRY ================= */
export const toggleInquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const inquiry = await Inquiry.findById(id);

    if (!inquiry) {
      return res.status(404).json({
        success: false,
        message: "Inquiry not found",
      });
    }

    // 🔁 TOGGLE STATUS
    inquiry.status =
      inquiry.status === "pending" ? "resolved" : "pending";

    await inquiry.save();

    res.json({
      success: true,
      message: `Inquiry marked as ${inquiry.status}`,
      status: inquiry.status,
    });
  } catch (err) {
    console.error("❌ toggleInquiryStatus ERROR:", err);
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= DELETE INQUIRY ================= */
export const deleteInquiry = async (req, res) => {
  try {
    const { id } = req.params;

    await Inquiry.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Inquiry deleted",
    });
  } catch (err) {
    res.json({
      success: false,
      message: err.message,
    });
  }
};

