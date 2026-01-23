import Report from "../models/report.js";

/* ================= CREATE REPORT ================= */
export const createReport = async (req, res) => {
  try {
    const { title, message, type } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required",
      });
    }

    const report = await Report.create({
      title,
      message,
      type,
      sender_id: req.user.id,
      sender_role: req.user.role,
    });

    res.json({
      success: true,
      message: "Report submitted successfully",
      report,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= ADMIN: GET ALL REPORTS ================= */
export const getAllReportsAdmin = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate("sender_id", "first_name last_name role")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      reports,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= ADMIN: UPDATE STATUS / RESPONSE ================= */
export const updateReportStatus = async (req, res) => {
  try {
    const { status, admin_response } = req.body;

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    if (status) report.status = status;
    if (admin_response) {
      report.admin_response = admin_response;
      report.responded_at = new Date();
    }

    await report.save();

    res.json({
      success: true,
      message: "Report updated successfully",
      report,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= ADMIN: DELETE REPORT ================= */
export const deleteReportAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    await report.deleteOne();

    return res.json({
      success: true,
      message: "Report deleted successfully",
    });
  } catch (err) {
    console.error("❌ deleteReportAdmin ERROR:", err);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

/* ================= USER: GET OWN REPORTS ================= */
export const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({
      sender_id: req.user.id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      reports,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};